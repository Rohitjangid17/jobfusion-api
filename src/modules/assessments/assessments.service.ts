import mongoose from "mongoose";
import Job from "../jobs/jobs.model.ts";
import Application from "../applications/applications.model.ts";
import Assessment, { AssessmentSubmission } from "./assessments.model.ts";
import type { AssessmentResponse, AssessmentResultResponse } from "./assessments.types.ts";
import type { CreateAssessmentInput, SubmitAssessmentInput } from "./assessments.validation.ts";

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
