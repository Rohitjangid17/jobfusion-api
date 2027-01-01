import mongoose from "mongoose";
import Job from "../jobs/jobs.model.ts";
import Application from "../applications/applications.model.ts";
import Assessment, { AssessmentInvitation, AssessmentSubmission } from "./assessments.model.ts";
import User from "../auth/auth.model.ts";
import type { AssessmentResponse, AssessmentResultResponse } from "./assessments.types.ts";
import type { CreateAssessmentInput, InviteCandidateInput, SubmitAssessmentInput } from "./assessments.validation.ts";

export const createAssessment = async (input: CreateAssessmentInput, actor: { id: string; role: "admin" | "recruiter"; company_id: string | null }) => {
    if (!mongoose.isValidObjectId(input.job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const job = await Job.findById(input.job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const assessment = await Assessment.create({
        job_id: job._id,
        created_by: new mongoose.Types.ObjectId(actor.id),
        title: input.title,
        duration_minutes: input.duration_minutes,
        pass_score: input.pass_score,
        questions: input.questions,
    });

    return {
        success: true as const,
        message: "Assessment created successfully",
        assessment: {
            id: assessment._id.toString(),
            job_id: assessment.job_id.toString(),
            title: assessment.title,
            duration_minutes: assessment.duration_minutes,
            pass_score: assessment.pass_score,
            questions: assessment.questions.map((question) => ({
                id: question._id.toString(),
                question: question.question,
                options: question.options,
            })),
            is_active: assessment.is_active,
        } satisfies AssessmentResponse,
    };
};

export const getAssessmentById = async (assessment_id: string | string[] | undefined, actor: { id: string; role: "admin" | "recruiter" | "candidate"; company_id: string | null }) => {
    if (typeof assessment_id !== "string" || !mongoose.isValidObjectId(assessment_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const assessment = await Assessment.findById(assessment_id);
    if (!assessment || !assessment.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const job = await Job.findById(assessment.job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment job not found",
        };
    }

    if (actor.role === "recruiter" && (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    if (actor.role === "candidate") {
        const application = await Application.findOne({ job_id: assessment.job_id, candidate_id: actor.id, });
        if (!application) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Assessment not found",
            };
        }
    }

    return {
        success: true as const,
        message: "Assessment fetched successfully",
        assessment: {
            id: assessment._id.toString(),
            job_id: assessment.job_id.toString(),
            title: assessment.title,
            duration_minutes: assessment.duration_minutes,
            pass_score: assessment.pass_score,
            questions: assessment.questions.map((question) => ({
                id: question._id.toString(),
                question: question.question,
                options: question.options,
            })),
            is_active: assessment.is_active,
        } satisfies AssessmentResponse,
    };
};

export const submitAssessment = async (assessment_id: string | string[] | undefined, candidate_id: string, input: SubmitAssessmentInput) => {
    if (typeof assessment_id !== "string" || !mongoose.isValidObjectId(assessment_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const assessment = await Assessment.findById(assessment_id);
    if (!assessment || !assessment.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const application = await Application.findOne({
        job_id: assessment.job_id,
        candidate_id,
    });
    if (!application) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    if (input.answers.length !== assessment.questions.length) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Answer count must match assessment question count",
        };
    }

    for (let index = 0; index < input.answers.length; index += 1) {
        const answer = input.answers[index];
        const question = assessment.questions[index];
        if (answer === undefined || !question || answer >= question.options.length) {
            return {
                success: false as const,
                statusCode: 400,
                message: "One or more answers are out of range",
            };
        }
    }

    const existing = await AssessmentSubmission.findOne({
        assessment_id: assessment._id,
        candidate_id,
    });
    if (existing) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Assessment has already been submitted",
        };
    }

    let correctAnswers = 0;
    for (let index = 0; index < assessment.questions.length; index += 1) {
        if (input.answers[index] === assessment.questions[index]?.correct_option) {
            correctAnswers += 1;
        }
    }

    const score = Math.round((correctAnswers / assessment.questions.length) * 100);
    const submission = await AssessmentSubmission.create({
        assessment_id: assessment._id,
        candidate_id: new mongoose.Types.ObjectId(candidate_id),
        answers: input.answers,
        score,
        passed: score >= assessment.pass_score,
        submitted_at: new Date(),
    });

    return {
        success: true as const,
        message: "Assessment submitted successfully",
        result: {
            id: submission._id.toString(),
            assessment_id: submission.assessment_id.toString(),
            candidate_id: submission.candidate_id.toString(),
            score: submission.score,
            passed: submission.passed,
            submitted_at: submission.submitted_at,
        } satisfies AssessmentResultResponse,
    };
};

export const getAssessmentResult = async (assessment_id: string | string[] | undefined, actor: { id: string; role: "admin" | "recruiter" | "candidate"; company_id: string | null }) => {
    if (typeof assessment_id !== "string" || !mongoose.isValidObjectId(assessment_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const assessment = await Assessment.findById(assessment_id);
    if (!assessment) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const filter: { assessment_id: mongoose.Types.ObjectId; candidate_id?: mongoose.Types.ObjectId } = {
        assessment_id: assessment._id,
    };

    if (actor.role === "candidate") {
        filter.candidate_id = new mongoose.Types.ObjectId(actor.id);
    }

    const submission = await AssessmentSubmission.findOne(filter);
    if (!submission) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment result not found",
        };
    }

    if (actor.role === "recruiter") {
        const job = await Job.findById(assessment.job_id);
        if (!actor.company_id || !job || job.company_id.toString() !== actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Assessment result not found",
            };
        }
    }

    return {
        success: true as const,
        message: "Assessment result fetched successfully",
        result: {
            id: submission._id.toString(),
            assessment_id: submission.assessment_id.toString(),
            candidate_id: submission.candidate_id.toString(),
            score: submission.score,
            passed: submission.passed,
            submitted_at: submission.submitted_at,
        } satisfies AssessmentResultResponse,
    };
};

export const inviteCandidateToAssessment = async (assessment_id: string | string[] | undefined, actor: { id: string; role: "admin" | "recruiter"; company_id: string | null }, input: InviteCandidateInput) => {
    if (typeof assessment_id !== "string" || !mongoose.isValidObjectId(assessment_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const assessment = await Assessment.findById(assessment_id);
    if (!assessment || !assessment.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const job = await Job.findById(assessment.job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment job not found",
        };
    }

    if (actor.role === "recruiter" &&
        (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    const candidate = await User.findOne({
        _id: input.candidate_id,
        role: "candidate",
        is_active: true,
    });
    if (!candidate) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    const application = await Application.findOne({
        job_id: assessment.job_id,
        candidate_id: candidate._id,
    });
    if (!application) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate has not applied to this job",
        };
    }

    const expiresAt = new Date(input.expires_at);
    if (expiresAt.getTime() <= Date.now()) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Invitation expiry must be in the future",
        };
    }
    if (await AssessmentInvitation.exists({ assessment_id: assessment._id, candidate_id: candidate._id, })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Candidate is already invited",
        };
    }

    const invitation = await AssessmentInvitation.create({
        assessment_id: assessment._id,
        candidate_id: candidate._id,
        invited_by: new mongoose.Types.ObjectId(actor.id),
        expires_at: expiresAt,
        status: "invited",
    });

    return {
        success: true as const,
        message: "Assessment invitation created successfully",
        invitation: {
            id: invitation._id.toString(),
            assessment_id: invitation.assessment_id.toString(),
            candidate_id: invitation.candidate_id.toString(),
            expires_at: invitation.expires_at,
            status: invitation.status,
            created_at: invitation.createdAt,
        },
    };
};

export const getCandidateInvitations = async (candidate_id: string) => {
    const invitations = await AssessmentInvitation.find({ candidate_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Assessment invitations fetched successfully",
        invitations: invitations.map((invitation) => ({
            id: invitation._id.toString(),
            assessment_id: invitation.assessment_id.toString(),
            expires_at: invitation.expires_at,
            status: invitation.status,
            accepted_at: invitation.accepted_at ?? null,
            created_at: invitation.createdAt,
        })),
        total: invitations.length,
    };
};

export const acceptAssessmentInvitation = async (candidate_id: string, invitation_id: string | string[] | undefined) => {
    if (typeof invitation_id !== "string" || !mongoose.isValidObjectId(invitation_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    const invitation = await AssessmentInvitation.findOne({
        _id: invitation_id,
        candidate_id,
    });

    if (!invitation) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    if (invitation.expires_at.getTime() <= Date.now()) {
        invitation.status = "expired";
        await invitation.save();
        return {
            success: false as const,
            statusCode: 400,
            message: "Assessment invitation has expired",
        };
    }

    if (invitation.status !== "invited") {
        return {
            success: false as const,
            statusCode: 409,
            message: "Assessment invitation cannot be accepted",
        };
    }

    invitation.status = "accepted";
    invitation.accepted_at = new Date();
    await invitation.save();

    return {
        success: true as const,
        message: "Assessment invitation accepted successfully",
        invitation: {
            id: invitation._id.toString(),
            assessment_id: invitation.assessment_id.toString(),
            expires_at: invitation.expires_at,
            status: invitation.status,
            accepted_at: invitation.accepted_at,
            created_at: invitation.createdAt,
        },
    };
};

export const cancelAssessmentInvitation = async (actor: { id: string; role: "admin" | "recruiter"; company_id: string | null }, invitation_id: string | string[] | undefined) => {
    if (typeof invitation_id !== "string" || !mongoose.isValidObjectId(invitation_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    const invitation = await AssessmentInvitation.findById(invitation_id);
    if (!invitation) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    const assessment = await Assessment.findById(invitation.assessment_id);
    if (!assessment) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment not found",
        };
    }

    if (actor.role === "recruiter") {
        const job = await Job.findById(assessment.job_id);
        if (!actor.company_id || !job || job.company_id.toString() !== actor.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Assessment invitation not found",
            };
        }
    }

    invitation.status = "cancelled";
    await invitation.save();

    return {
        success: true as const,
        message: "Assessment invitation cancelled successfully",
    };
};

export const getAssessmentInvitationResult = async (candidate_id: string, invitation_id: string | string[] | undefined) => {
    if (typeof invitation_id !== "string" || !mongoose.isValidObjectId(invitation_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    const invitation = await AssessmentInvitation.findOne({
        _id: invitation_id,
        candidate_id,
    });
    if (!invitation) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Assessment invitation not found",
        };
    }

    const submission = await AssessmentSubmission.findOne({
        assessment_id: invitation.assessment_id,
        candidate_id,
    });

    return {
        success: true as const,
        message: "Assessment invitation result fetched successfully",
        invitation: {
            id: invitation._id.toString(),
            assessment_id: invitation.assessment_id.toString(),
            status: invitation.status,
            expires_at: invitation.expires_at,
            accepted_at: invitation.accepted_at ?? null,
        },
        result: submission ? {
            id: submission._id.toString(),
            score: submission.score,
            passed: submission.passed,
            submitted_at: submission.submitted_at
        } : null,
    };
};
