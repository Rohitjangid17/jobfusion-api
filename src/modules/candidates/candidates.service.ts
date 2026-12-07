import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import type {
    CandidateActor,
    CandidateResponse,
    UpdateCandidateProfileInput,
} from "./candidates.types.ts";

type CandidateFilter = NonNullable<Parameters<typeof User.find>[0]>;

export const getCandidateList = async (actor: CandidateActor) => {
    const filter: CandidateFilter = { role: "candidate" };

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        const candidateIds = await Application.distinct("candidate_id", {
            job_id: { $in: jobs.map((job) => job._id) },
        });
        filter._id = { $in: candidateIds };
    }

    const [candidates, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1, _id: -1 }),
        User.countDocuments(filter),
    ]);

    return {
        success: true as const,
        candidates: candidates.map((candidate): CandidateResponse => ({
            id: candidate._id.toString(),
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone ?? null,
            location: candidate.location ?? null,
            resume_url: candidate.resume_url ?? null,
            skills: candidate.skills,
            is_active: candidate.is_active,
        })),
        total,
    };
};

export const getCandidateById = async (
    candidateId: string,
    actor: CandidateActor
) => {
    if (!mongoose.isValidObjectId(candidateId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }

        const jobs = await Job.find({ company_id: actor.company_id }).select("_id");
        const application = await Application.exists({
            candidate_id: candidateId,
            job_id: { $in: jobs.map((job) => job._id) },
        });

        if (!application) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Candidate not found",
            };
        }
    }

    const candidate = await User.findOne({
        _id: candidateId,
        role: "candidate",
    });

    if (!candidate) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    return {
        success: true as const,
        candidate: {
            id: candidate._id.toString(),
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone ?? null,
            location: candidate.location ?? null,
            resume_url: candidate.resume_url ?? null,
            skills: candidate.skills,
            is_active: candidate.is_active,
        },
    };
};

export const getMyCandidateProfile = async (candidateId: string) => {
    if (!mongoose.isValidObjectId(candidateId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    const candidate = await User.findOne({
        _id: candidateId,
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

    return {
        success: true as const,
        candidate: {
            id: candidate._id.toString(),
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone ?? null,
            location: candidate.location ?? null,
            resume_url: candidate.resume_url ?? null,
            skills: candidate.skills,
            is_active: candidate.is_active,
        },
    };
};

export const updateMyCandidateProfile = async (
    candidateId: string,
    input: UpdateCandidateProfileInput
) => {
    if (!mongoose.isValidObjectId(candidateId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    const candidate = await User.findOne({
        _id: candidateId,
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

    if (input.name !== undefined) candidate.name = input.name;
    if (input.phone !== undefined) candidate.phone = input.phone;
    if (input.location !== undefined) candidate.location = input.location;
    if (input.resume_url !== undefined) candidate.resume_url = input.resume_url;
    if (input.skills !== undefined) candidate.skills = input.skills;

    await candidate.save();

    return {
        success: true as const,
        candidate: {
            id: candidate._id.toString(),
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone ?? null,
            location: candidate.location ?? null,
            resume_url: candidate.resume_url ?? null,
            skills: candidate.skills,
            is_active: candidate.is_active,
        },
    };
};

export const deactivateCandidate = async (candidateId: string) => {
    if (!mongoose.isValidObjectId(candidateId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    const candidate = await User.findOneAndUpdate(
        { _id: candidateId, role: "candidate" },
        { $set: { is_active: false } },
        { new: true, runValidators: true }
    );

    if (!candidate) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    return {
        success: true as const,
        candidate: {
            id: candidate._id.toString(),
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone ?? null,
            location: candidate.location ?? null,
            resume_url: candidate.resume_url ?? null,
            skills: candidate.skills,
            is_active: candidate.is_active,
        },
    };
};
