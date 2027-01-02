import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import { JWT_SECRET } from "../../shared/constants/index.ts";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import Notification from "../notifications/notifications.model.ts";
import Interview from "./interviews.model.ts";
import InterviewAvailability from "../interview-availability/interview-availability.model.ts";
import type { CreateInterviewInput, InterviewActor, InterviewFilter, SubmitInterviewFeedbackInput, UpdateInterviewInput, GetAvailableInterviewSlotsInput, BookInterviewSlotInput, CreateInterviewMeetingInput, SetInterviewReminderInput, UpdateInterviewNotesInput, UpsertInterviewRecordingInput } from "./interviews.types.ts";
import User from "../auth/auth.model.ts";
import InterviewReminder from "./interview-reminders.model.ts";
import { escapeIcsText, formatIcsDate } from "../../shared/utils/index.ts";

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

export const upsertInterviewRecording = async (interview_id: string, input: UpsertInterviewRecordingInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role !== "super-admin" && actor.role !== "admin" && actor.role !== "recruiter") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to manage interview recordings",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (input.recording_url !== undefined) result.interview.recording_url = input.recording_url;
    if (input.transcript !== undefined) result.interview.recording_transcript = input.transcript;
    if (input.status !== undefined) result.interview.recording_status = input.status;
    if (input.duration_seconds !== undefined) result.interview.recording_duration_seconds = input.duration_seconds;
    result.interview.recording_uploaded_by = new mongoose.Types.ObjectId(actor.id);
    await result.interview.save();

    return {
        success: true as const,
        message: "Interview recording updated successfully",
        recording: {
            interview_id: result.interview._id.toString(),
            recording_url: result.interview.recording_url ?? null,
            transcript: result.interview.recording_transcript ?? null,
            status: result.interview.recording_status ?? "processing",
            duration_seconds: result.interview.recording_duration_seconds ?? null,
            uploaded_by: actor.id,
            updated_at: result.interview.updatedAt,
        },
    };
};

export const getInterviewRecording = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (!result.interview.recording_status ||
        result.interview.recording_status === "deleted") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview recording not found",
        };
    }

    return {
        success: true as const,
        message: "Interview recording fetched successfully",
        recording: {
            interview_id: result.interview._id.toString(),
            recording_url: result.interview.recording_url ?? null,
            transcript: actor.role === "candidate"
                ? null
                : result.interview.recording_transcript ?? null,
            status: result.interview.recording_status,
            duration_seconds: result.interview.recording_duration_seconds ?? null,
            uploaded_by: result.interview.recording_uploaded_by?.toString() ?? null,
            updated_at: result.interview.updatedAt,
        },
    };
};

export const deleteInterviewRecording = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role !== "super-admin" && actor.role !== "admin" && actor.role !== "recruiter") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to delete interview recordings",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    result.interview.recording_status = "deleted";
    await result.interview.save();

    return {
        success: true as const,
        message: "Interview recording deleted successfully",
    };
};

export const updateInterviewNotesAndRubric = async (interview_id: string, input: UpdateInterviewNotesInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role !== "admin" && actor.role !== "recruiter") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to update interview notes",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (input.notes !== undefined) {
        result.interview.interview_notes = input.notes;
    }

    if (input.rubric !== undefined) {
        result.interview.set("rubric", input.rubric.map((item) => ({
            criterion: item.criterion,
            score: item.score,
            max_score: item.max_score,
            comments: item.comments ?? null,
        })));
    }
    await result.interview.save();

    const rubric = (result.interview.rubric ?? []).map((item) => ({
        criterion: item.criterion,
        score: item.score,
        max_score: item.max_score,
        comments: item.comments ?? null,
    }));
    const totalScore = rubric.reduce((total, item) => total + item.score, 0);
    const maxScore = rubric.reduce((total, item) => total + item.max_score, 0);

    return {
        success: true as const,
        message: "Interview notes and rubric updated successfully",
        review: {
            notes: result.interview.interview_notes ?? null,
            rubric,
            total_score: totalScore,
            max_score: maxScore,
        },
    };
};

export const getInterviewNotesAndRubric = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role === "candidate") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to view interview notes",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const rubric = (result.interview.rubric ?? []).map((item) => ({
        criterion: item.criterion,
        score: item.score,
        max_score: item.max_score,
        comments: item.comments ?? null,
    }));
    const totalScore = rubric.reduce((total, item) => total + item.score, 0);
    const maxScore = rubric.reduce((total, item) => total + item.max_score, 0);

    return {
        success: true as const,
        message: "Interview notes and rubric fetched successfully",
        review: {
            notes: result.interview.interview_notes ?? null,
            rubric,
            total_score: totalScore,
            max_score: maxScore,
        },
    };
};

const createIcsCalendar = (interviews: Array<{ _id: mongoose.Types.ObjectId; scheduled_at: Date; duration_minutes: number; meeting_url?: string | null; status: string; }>, titlePrefix: string): string => {
    const now = formatIcsDate(new Date());
    const events = interviews.filter((interview) => interview.status === "scheduled").map((interview) => {
        const end = new Date(interview.scheduled_at.getTime() + interview.duration_minutes * 60 * 1000);
        const description = interview.meeting_url ? `Meeting URL: ${interview.meeting_url}` : "JobFusion interview";

        return [
            "BEGIN:VEVENT",
            `UID:${interview._id.toString()}@jobfusion.local`,
            `DTSTAMP:${now}`,
            `DTSTART:${formatIcsDate(interview.scheduled_at)}`,
            `DTEND:${formatIcsDate(end)}`,
            `SUMMARY:${escapeIcsText(`${titlePrefix} Interview`)}`,
            `DESCRIPTION:${escapeIcsText(description)}`,
            ...(interview.meeting_url ? [`URL:${escapeIcsText(interview.meeting_url)}`] : []),
            "STATUS:CONFIRMED",
            "END:VEVENT",
        ].join("\r\n");
    });

    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JobFusion//Interviews//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...events, "END:VCALENDAR",].join("\r\n");
};

export const getInterviewCalendar = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Calendar export is only available for scheduled interviews",
        };
    }

    const calendar = createIcsCalendar([result.interview], "JobFusion");
    return {
        success: true as const,
        filename: `interview-${result.interview._id.toString()}.ics`,
        calendar,
    };
};

export const getInterviewCalendarFeed = async (actor: InterviewActor) => {
    const filter: InterviewFilter = {};

    if (actor.role === "candidate") {
        const applications = await Application.find({ candidate_id: actor.id }).select("_id");
        filter.application_id = {
            $in: applications.map((application) => application._id),
        };
    } else if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        const applications = await Application.find({
            job_id: { $in: jobs.map((job) => job._id) },
        }).select("_id");
        filter.application_id = {
            $in: applications.map((application) => application._id),
        };
    }

    const interviews = await Interview.find({
        ...filter,
        status: "scheduled",
        scheduled_at: { $gte: new Date() },
    }).sort({ scheduled_at: 1, _id: 1 });

    return {
        success: true as const,
        filename: "jobfusion-interviews.ics",
        calendar: createIcsCalendar(interviews, "JobFusion"),
    };
};

export const setInterviewReminder = async (interview_id: string, input: SetInterviewReminderInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Reminder can only be set for a scheduled interview",
        };
    }

    const reminder = await InterviewReminder.findOneAndUpdate(
        { interview_id: result.interview._id, user_id: actor.id },
        {
            $set: { minutes_before: input.minutes_before },
        },
        { upsert: true, new: true, runValidators: true }
    );

    return {
        success: true as const,
        message: "Interview reminder updated successfully",
        reminder: {
            id: reminder._id.toString(),
            interview_id: reminder.interview_id.toString(),
            minutes_before: reminder.minutes_before,
            reminder_at: new Date(
                result.interview.scheduled_at.getTime() - reminder.minutes_before * 60 * 1000
            ),
        },
    };
};

export const getUpcomingInterviewReminders = async (actor: InterviewActor) => {
    const reminders = await InterviewReminder.find({ user_id: actor.id });
    const interviewIds = reminders.map((reminder) => reminder.interview_id);
    const interviews = await Interview.find({
        _id: { $in: interviewIds },
        status: "scheduled",
        scheduled_at: { $gte: new Date() },
    }).sort({ scheduled_at: 1, _id: 1 });

    const reminderByInterviewId = new Map(
        reminders.map((reminder) => [reminder.interview_id.toString(), reminder])
    );

    return {
        success: true as const,
        message: "Upcoming interview reminders fetched successfully",
        reminders: interviews.map((interview) => {
            const reminder = reminderByInterviewId.get(interview._id.toString());
            return {
                interview_id: interview._id.toString(),
                scheduled_at: interview.scheduled_at,
                minutes_before: reminder?.minutes_before ?? 60,
                reminder_at: new Date(
                    interview.scheduled_at.getTime() -
                    (reminder?.minutes_before ?? 60) * 60 * 1000
                ),
            };
        }),
        total: interviews.length,
    };
};

export const sendInterviewReminder = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Reminder can only be sent for a scheduled interview",
        };
    }

    const reminder = await InterviewReminder.findOneAndUpdate(
        { interview_id: result.interview._id, user_id: actor.id },
        { $set: { sent_at: new Date() } },
        { upsert: true, new: true, runValidators: true }
    );

    await Notification.create({
        recipient_id: actor.id,
        title: "Interview reminder",
        message: `Your interview is scheduled for ${result.interview.scheduled_at.toISOString()}.`,
        resource_type: "interview",
        resource_id: result.interview._id,
        read_at: null,
    });

    return {
        success: true as const,
        message: "Interview reminder sent successfully",
        reminder: {
            id: reminder._id.toString(),
            sent_at: reminder.sent_at ?? new Date(),
        },
    };
};

export const createInterviewMeeting = async (interview_id: string, input: CreateInterviewMeetingInput, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role !== "admin" && actor.role !== "recruiter") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to create this meeting",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Meeting can only be created for a scheduled interview",
        };
    }

    if (result.interview.meeting_status === "created" || result.interview.meeting_status === "active") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Interview meeting already exists",
        };
    }

    const meetingId = randomBytes(12).toString("hex");
    const meetingUrl = input.meeting_url ?? (input.provider === "internal" ? `/video-interviews/${meetingId}` : `https://meet.jit.si/jobfusion-${meetingId}`);

    result.interview.meeting_provider = input.provider;
    result.interview.meeting_id = meetingId;
    result.interview.meeting_url = meetingUrl;
    result.interview.meeting_status = "created";
    await result.interview.save();

    await Notification.create({
        recipient_id: result.application.candidate_id,
        title: "Interview meeting created",
        message: "Your interview meeting link is now available.",
        resource_type: "interview",
        resource_id: result.interview._id,
        read_at: null,
    });

    return {
        success: true as const,
        meeting: {
            id: meetingId,
            provider: result.interview.meeting_provider,
            url: meetingUrl,
            status: result.interview.meeting_status,
            scheduled_at: result.interview.scheduled_at,
            expires_at: new Date(
                result.interview.scheduled_at.getTime() +
                result.interview.duration_minutes * 60 * 1000
            ),
        },
    };
};

export const getInterviewMeeting = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (!result.interview.meeting_id || !result.interview.meeting_url) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview meeting not found",
        };
    }

    return {
        success: true as const,
        meeting: {
            id: result.interview.meeting_id,
            provider: result.interview.meeting_provider,
            url: result.interview.meeting_url,
            status: result.interview.meeting_status,
            scheduled_at: result.interview.scheduled_at,
            expires_at: new Date(
                result.interview.scheduled_at.getTime() +
                result.interview.duration_minutes * 60 * 1000
            ),
        },
    };
};

export const deleteInterviewMeeting = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (actor.role !== "admin" && actor.role !== "recruiter") {
        return {
            success: false as const,
            statusCode: 403,
            message: "You are not authorized to delete this meeting",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (!result.interview.meeting_id) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview meeting not found",
        };
    }

    result.interview.meeting_status = "cancelled";
    result.interview.meeting_url = null;
    result.interview.meeting_id = null;
    await result.interview.save();

    return {
        success: true as const,
        message: "Interview meeting deleted successfully",
    };
};

export const createInterviewJoinToken = async (interview_id: string, actor: InterviewActor) => {
    if (!mongoose.isValidObjectId(interview_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (!JWT_SECRET) {
        return {
            success: false as const,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    const result = await getAccessibleInterview(interview_id, actor);
    if (!result) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview not found",
        };
    }

    if (!result.interview.meeting_id || !result.interview.meeting_url) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Interview meeting not found",
        };
    }

    if (result.interview.status !== "scheduled") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Interview meeting is not available",
        };
    }

    const expiresAt = new Date(result.interview.scheduled_at.getTime() + result.interview.duration_minutes * 60 * 1000);
    const joinToken = jwt.sign(
        {
            purpose: "interview_join",
            interview_id: result.interview._id.toString(),
            user_id: actor.id,
            role: actor.role,
        },
        JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: Math.max(60, Math.floor((expiresAt.getTime() - Date.now()) / 1000))
        }
    );

    return {
        success: true as const,
        join: {
            token: joinToken,
            meeting_url: result.interview.meeting_url,
            expires_at: expiresAt,
        },
    };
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
