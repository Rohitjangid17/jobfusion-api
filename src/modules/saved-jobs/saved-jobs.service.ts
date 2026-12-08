import mongoose from "mongoose";
import Company from "../companies/companies.model.ts";
import Job from "../jobs/jobs.model.ts";
import SavedJob from "./saved-jobs.model.ts";
import type { CreateSavedJobInput, SavedJobResponse } from "./saved-jobs.types.ts";

export const createNewSavedJob = async (candidate_id: string, input: CreateSavedJobInput) => {
    if (!mongoose.isValidObjectId(input.job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found"
        };
    }

    const job = await Job.findOne({ _id: input.job_id, status: "open" });

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found"
        };
    }

    const company = await Company.findOne({ _id: job.company_id, is_active: true, });

    if (!company) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found"
        };
    }

    if (await SavedJob.exists({ candidate_id: candidate_id, job_id: job._id })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Job is already saved"
        };
    }

    const savedJob = await SavedJob.create({ candidate_id: new mongoose.Types.ObjectId(candidate_id), job_id: job._id, });

    return {
        success: true as const,
        message: "Job saved successfully",
        saved_job: {
            id: savedJob._id.toString(),
            saved_at: savedJob.createdAt,
            job: {
                id: job._id.toString(),
                title: job.title,
                description: job.description,
                location: job.location,
                employment_type: job.employment_type,
                salary_min: job.salary_min ?? null,
                salary_max: job.salary_max ?? null,
                skills: job.skills,
                status: job.status,
                company_id: job.company_id.toString(),
                recruiter_id: job.recruiter_id.toString(),
            }
        } satisfies SavedJobResponse
    };
};

export const getSavedJobList = async (candidate_id: string) => {
    const savedJobs = await SavedJob.find({ candidate_id: candidate_id }).sort({ createdAt: -1, _id: -1 });
    const jobs = await Job.find({ _id: { $in: savedJobs.map((savedJob) => savedJob.job_id) } });
    const jobById = new Map(jobs.map((job) => [job._id.toString(), job]));

    const savedJobResponses: SavedJobResponse[] = [];

    for (const savedJob of savedJobs) {
        const job = jobById.get(savedJob.job_id.toString());

        if (!job) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Saved job references a missing job"
            };
        }

        savedJobResponses.push({
            id: savedJob._id.toString(),
            saved_at: savedJob.createdAt,
            job: {
                id: job._id.toString(),
                title: job.title,
                description: job.description,
                location: job.location,
                employment_type: job.employment_type,
                salary_min: job.salary_min ?? null,
                salary_max: job.salary_max ?? null,
                skills: job.skills,
                status: job.status,
                company_id: job.company_id.toString(),
                recruiter_id: job.recruiter_id.toString(),
            },
        });
    }

    return {
        success: true as const,
        message: "Saved jobs fetched successfully",
        saved_jobs: savedJobResponses,
        total: savedJobResponses.length
    };
};

export const deleteSavedJobById = async (candidate_id: string, job_id: string | string[] | undefined) => {
    if (typeof job_id !== "string" || !mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Saved job not found"
        };
    }

    const savedJob = await SavedJob.findOneAndDelete({ candidate_id: candidate_id, job_id: job_id, });

    if (!savedJob) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Saved job not found"
        };
    }

    return {
        success: true as const,
        message: "Saved job removed successfully"
    };
};
