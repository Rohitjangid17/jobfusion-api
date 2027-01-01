import mongoose from "mongoose";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import Notification from "../notifications/notifications.model.ts";
import Interview from "./interviews.model.ts";
import InterviewAvailability from "../interview-availability/interview-availability.model.ts";
import type { CreateInterviewInput, InterviewActor, InterviewFilter, SubmitInterviewFeedbackInput, UpdateInterviewInput, GetAvailableInterviewSlotsInput, BookInterviewSlotInput } from "./interviews.types.ts";
import User from "../auth/auth.model.ts";

const getAccessibleInterview = async (interview_id: string, actor: InterviewActor) => {
    const interview = await Interview.findById(interview_id);

    if (!interview) {
        return null;
    }

    const application = await Application.findById(interview.application_id);

    if (!application) {
        return null;
    }

    if (actor.role === "admin") {
        return { interview, application };
    }

    if (actor.role === "candidate") {
        return application.candidate_id.toString() === actor.id ? { interview, application } : null;
    }

    if (!actor.company_id) {
        return null;
    }

    const job = await Job.findById(application.job_id);

    if (job?.company_id.toString() !== actor.company_id) {
        return null;
    }

    return { interview, application };
};

export const createNewInterview = async (input: CreateInterviewInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(input.application_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application not found"
        };
    }

    const application = await Application.findById(input.application_id);

    if (!application || application.status === "rejected" || application.status === "withdrawn" || application.status === "hired") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible application not found"
        };
    }

    const job = await Job.findById(application.job_id);

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application job not found"
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible application not found"
        };
    }

    const interview = await Interview.create({
        application_id: application._id,
        interviewer_id: new mongoose.Types.ObjectId(actor.id),
        scheduled_at: new Date(input.scheduled_at),
        duration_minutes: input.duration_minutes,
        ...(input.meeting_url === undefined ? {} : { meeting_url: input.meeting_url }),
        status: "scheduled"
    });

    await Notification.create({
        recipient_id: application.candidate_id,
        title: "Interview scheduled",
        message: `Your interview is scheduled for ${interview.scheduled_at.toISOString()}.`,
        resource_type: "interview",
        resource_id: interview._id,
        read_at: null,
    });

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: null
        }
    };
};

export const getAvailableSlotsForApplication = async (input: GetAvailableInterviewSlotsInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(input.application_id) || !mongoose.isValidObjectId(input.interviewer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application or interviewer not found",
        };
    }

    const application = await Application.findById(input.application_id);
    if (!application || application.status === "rejected" || application.status === "withdrawn" || application.status === "hired") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible application not found",
        };
    }

    if (actor.role === "candidate" && application.candidate_id.toString() !== actor.id) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible application not found",
        };
    }

    const interviewer = await User.findOne({ _id: input.interviewer_id, role: "recruiter", is_active: true, });
    if (!interviewer) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interviewer not found",
        };
    }

    const availability = await InterviewAvailability.find({
        interviewer_id: input.interviewer_id,
        date: input.date,
        is_active: true,
    }).sort({ start_time: 1 });

    const scheduled = await Interview.find({
        interviewer_id: input.interviewer_id,
        status: "scheduled",
        scheduled_at: {
            $gte: new Date(`${input.date}T00:00:00.000Z`),
            $lt: new Date(`${input.date}T23:59:59.999Z`),
        },
    }).select("scheduled_at duration_minutes");

    const slots: Array<{ start_time: string; end_time: string; duration_minutes: number }> = [];

    for (const item of availability) {
        const [startHour = 0, startMinute = 0] = item.start_time.split(":").map(Number);
        const [endHour = 0, endMinute = 0] = item.end_time.split(":").map(Number);
        const rangeStart = startHour * 60 + startMinute;
        const rangeEnd = endHour * 60 + endMinute;

        for (let cursor = rangeStart; cursor + item.duration_minutes <= rangeEnd; cursor += item.duration_minutes) {
            const slotStart = `${Math.floor(cursor / 60).toString().padStart(2, "0")}:${(cursor % 60).toString().padStart(2, "0")}`;
            const slotEnd = `${Math.floor((cursor + item.duration_minutes) / 60).toString().padStart(2, "0")}:${((cursor + item.duration_minutes) % 60).toString().padStart(2, "0")}`;
            const conflict = scheduled.some((interview) => {
                const interviewStart = interview.scheduled_at.getUTCHours() * 60 + interview.scheduled_at.getUTCMinutes();
                return cursor < interviewStart + interview.duration_minutes &&
                    cursor + item.duration_minutes > interviewStart;
            });

            if (!conflict) {
                slots.push({
                    start_time: slotStart,
                    end_time: slotEnd,
                    duration_minutes: item.duration_minutes,
                });
            }
        }
    }

    return {
        success: true as const,
        slots,
        total: slots.length,
    };
};

export const bookInterviewSlot = async (input: BookInterviewSlotInput, actor: InterviewActor) => {
    if (actor.role !== "candidate") {
        return {
            success: false as const,
            statusCode: 403,
            message: "Only candidates can book interview slots",
        };
    }

    if (!mongoose.isValidObjectId(input.application_id) || !mongoose.isValidObjectId(input.interviewer_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Application or interviewer not found",
        };
    }

    const application = await Application.findById(input.application_id);
    if (!application || application.candidate_id.toString() !== actor.id ||
        application.status === "rejected" ||
        application.status === "withdrawn" ||
        application.status === "hired") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Eligible application not found",
        };
    }

    const availability = await InterviewAvailability.find({
        interviewer_id: input.interviewer_id,
        date: input.date,
        is_active: true,
    });

    if (availability.length === 0) {
        return {
            success: false as const,
            statusCode: 404,
            message: "No availability found for this date",
        };
    }

    const [startHour = 0, startMinute = 0] = input.start_time.split(":").map(Number);
    const requestedStart = startHour * 60 + startMinute;
    const requestedEnd = requestedStart + input.duration_minutes;
    const matchingAvailability = availability.find((item) => {
        const [rangeStartHour = 0, rangeStartMinute = 0] = item.start_time.split(":").map(Number);
        const [rangeEndHour = 0, rangeEndMinute = 0] = item.end_time.split(":").map(Number);
        return requestedStart >= rangeStartHour * 60 + rangeStartMinute && requestedEnd <= rangeEndHour * 60 + rangeEndMinute && input.duration_minutes <= item.duration_minutes;
    });

    if (!matchingAvailability) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Selected slot is not available",
        };
    }

    const scheduledAt = new Date(`${input.date}T${input.start_time}:00.000Z`);
    if (scheduledAt.getTime() <= Date.now()) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Interview must be scheduled for a future date",
        };
    }

    const conflict = await Interview.findOne({
        interviewer_id: input.interviewer_id,
        status: "scheduled",
        scheduled_at: { $lt: new Date(scheduledAt.getTime() + input.duration_minutes * 60 * 1000) },
    });

    if (conflict) {
        const conflictEnd = conflict.scheduled_at.getTime() + conflict.duration_minutes * 60 * 1000;
        if (conflictEnd > scheduledAt.getTime()) {
            return {
                success: false as const,
                statusCode: 409,
                message: "Selected slot conflicts with an existing interview",
            };
        }
    }

    const interview = await Interview.create({
        application_id: application._id,
        interviewer_id: new mongoose.Types.ObjectId(input.interviewer_id),
        scheduled_at: scheduledAt,
        duration_minutes: input.duration_minutes,
        ...(input.meeting_url === undefined ? {} : { meeting_url: input.meeting_url }),
        status: "scheduled",
    });

    await Notification.create({
        recipient_id: application.candidate_id,
        title: "Interview booked",
        message: `Your interview is booked for ${interview.scheduled_at.toISOString()}.`,
        resource_type: "interview",
        resource_id: interview._id,
        read_at: null,
    });

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: null,
        },
    };
};

export const getInterviewList = async (actor: InterviewActor) => {
    const filter: InterviewFilter = {};

    if (actor.role === "candidate") {
        const applications = await Application.find({ candidate_id: actor.id, }).select("_id");

        filter.application_id = { $in: applications.map((application) => application._id), };
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company"
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id, }).select("_id");
        const applications = await Application.find({ job_id: { $in: jobs.map((job) => job._id) }, }).select("_id");
        filter.application_id = { $in: applications.map((application) => application._id), };
    }

    const interviews = await Interview.find(filter).sort({ scheduled_at: 1, _id: 1, });

    const applications = await Application.find({ _id: { $in: interviews.map((interview) => interview.application_id) }, }).select("_id candidate_id");

    const candidateIdByApplicationId = new Map(
        applications.map((application) => [
            application._id.toString(),
            application.candidate_id.toString()
        ])
    );

    const interviewResponses = interviews.map((interview) => {
        const candidateId = candidateIdByApplicationId.get(interview.application_id.toString());

        if (!candidateId) {
            throw new Error("An interview references a missing application");
        }

        return {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: candidateId,
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback:
                actor.role !== "candidate" && interview.feedback_submitted_at
                    ? {
                        rating: interview.feedback_rating ?? null,
                        comments: interview.feedback_comments ?? null,
                        recommendation: interview.recommendation ?? null,
                        submitted_at: interview.feedback_submitted_at,
                    }
                    : null
        };
    });

    return {
        success: true as const,
        interviews: interviewResponses,
        total: interviewResponses.length
    };
};

export const getSingleInterviewById = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);

    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    const { interview, application } = result;

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: actor.role !== "candidate" && interview.feedback_submitted_at ? {
                rating: interview.feedback_rating ?? null,
                comments: interview.feedback_comments ?? null,
                recommendation: interview.recommendation ?? null,
                submitted_at: interview.feedback_submitted_at,
            } : null
        }
    };
};

export const updateInterviewById = async (interview_id: string, input: UpdateInterviewInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);

    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Only scheduled interviews can be updated"
        };
    }

    if (input.scheduled_at !== undefined) {
        result.interview.scheduled_at = new Date(input.scheduled_at);
    }

    if (input.duration_minutes !== undefined) {
        result.interview.duration_minutes = input.duration_minutes;
    }

    if (input.meeting_url !== undefined) {
        result.interview.meeting_url = input.meeting_url;
    }

    await result.interview.save();

    await Notification.create({
        recipient_id: result.application.candidate_id,
        title: "Interview updated",
        message: `Your interview has been rescheduled to ${result.interview.scheduled_at.toISOString()}.`,
        resource_type: "interview",
        resource_id: result.interview._id,
        read_at: null,
    });

    const { interview, application } = result;

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: interview.feedback_submitted_at ? {
                rating: interview.feedback_rating ?? null,
                comments: interview.feedback_comments ?? null,
                recommendation: interview.recommendation ?? null,
                submitted_at: interview.feedback_submitted_at,
            } : null
        }
    };
};

export const cancelInterviewById = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);

    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Only scheduled interviews can be cancelled"
        };
    }

    result.interview.status = "cancelled";
    await result.interview.save();

    await Notification.create({
        recipient_id: result.application.candidate_id,
        title: "Interview cancelled",
        message: "Your scheduled interview has been cancelled.",
        resource_type: "interview",
        resource_id: result.interview._id,
        read_at: null,
    });

    const { interview, application } = result;

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: interview.feedback_submitted_at ? {
                rating: interview.feedback_rating ?? null,
                comments: interview.feedback_comments ?? null,
                recommendation: interview.recommendation ?? null,
                submitted_at: interview.feedback_submitted_at,
            } : null
        }
    };
};

export const submitInterviewFeedbackById = async (interview_id: string, input: SubmitInterviewFeedbackInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);

    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found"
        };
    }

    if (result.interview.status === "cancelled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Feedback cannot be submitted for a cancelled interview"
        };
    }

    result.interview.feedback_rating = input.rating;
    result.interview.feedback_comments = input.comments ?? null;
    result.interview.recommendation = input.recommendation;
    result.interview.feedback_submitted_at = new Date();
    result.interview.status = "completed";

    await result.interview.save();

    if (input.recommendation === "proceed") {
        result.application.status = "shortlisted";
    } else if (input.recommendation === "reject") {
        result.application.status = "rejected";
    } else {
        result.application.status = "reviewing";
    }

    await result.application.save();

    await Notification.create({
        recipient_id: result.application.candidate_id,
        title: "Interview feedback recorded",
        message: `Your application status is now ${result.application.status}.`,
        resource_type: "interview",
        resource_id: result.interview._id,
        read_at: null,
    });

    const { interview, application } = result;

    return {
        success: true as const,
        interview: {
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            candidate_id: application.candidate_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
            status: interview.status,
            feedback: {
                rating: interview.feedback_rating ?? null,
                comments: interview.feedback_comments ?? null,
                recommendation: interview.recommendation ?? null,
                submitted_at: interview.feedback_submitted_at
            },
        }
    };
};
