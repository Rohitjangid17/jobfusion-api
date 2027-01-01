import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import ResumeParse, { ScreeningResult } from "./resume-screening.model.ts";
import type { ResumeParseResponse, ScreeningResultResponse } from "./resume-screening.types.ts";
import type { ParseResumeInput } from "./resume-screening.validation.ts";

export const parseCandidateResume = async (candidate_id: string, input: ParseResumeInput, actor: { id: string; role: "admin" | "recruiter" | "candidate" }) => {
    if (!mongoose.isValidObjectId(candidate_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate not found",
        };
    }

    if (actor.role === "candidate" && candidate_id !== actor.id) {
        return {
            success: false as const,
            statusCode: 403,
            message: "You can only parse your own resume",
        };
    }

    const candidate = await User.findOne({
        _id: candidate_id,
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

    const parsedSkills = [...new Set([...(candidate.skills ?? []), ...(input.skills ?? []),].map((skill) => skill.trim()).filter(Boolean))];

    candidate.resume_url = input.resume_url;
    if (parsedSkills.length > 0) candidate.skills = parsedSkills;
    await candidate.save();

    const parsed = await ResumeParse.create({
        candidate_id: candidate._id,
        resume_url: input.resume_url,
        parsed_skills: parsedSkills,
        ...(input.summary === undefined ? {} : { summary: input.summary }),
    });

    return {
        success: true as const,
        message: "Resume parsed successfully",
        resume: {
            id: parsed._id.toString(),
            candidate_id: parsed.candidate_id.toString(),
            resume_url: parsed.resume_url,
            parsed_skills: parsed.parsed_skills,
            summary: parsed.summary ?? null,
            created_at: parsed.createdAt,
        } satisfies ResumeParseResponse,
    };
};

export const runCandidateScreening = async (job_id: string, actor: { id: string; role: "admin" | "recruiter"; company_id: string | null }) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const job = await Job.findById(job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    if (actor.role === "recruiter" &&
        (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const applications = await Application.find({ job_id }).select("candidate_id");
    const candidateIds = applications.map((application) => application.candidate_id);
    const candidates = await User.find({
        _id: { $in: candidateIds },
        role: "candidate",
        is_active: true,
    }).select("name location skills");

    const jobSkills = job.skills.map((skill) => skill.trim().toLowerCase()).filter(Boolean);
    const results: ScreeningResultResponse[] = [];

    for (const candidate of candidates) {
        const candidateSkills = [...new Set((candidate.skills ?? []).map((skill) => skill.trim().toLowerCase()).filter(Boolean))];
        const matchedSkills = jobSkills.filter((skill) => candidateSkills.includes(skill));
        const missingSkills = jobSkills.filter((skill) => !candidateSkills.includes(skill));
        const skillScore = jobSkills.length > 0 ? matchedSkills.length / jobSkills.length : 0;
        const locationMatch = Boolean(candidate.location && job.location.toLowerCase().includes(candidate.location.toLowerCase()));
        const matchScore = Math.round((skillScore * (job.location ? 0.8 : 1) + (locationMatch ? 0.2 : 0)) * 100);

        const result = await ScreeningResult.findOneAndUpdate(
            { job_id: job._id, candidate_id: candidate._id },
            {
                $set: {
                    match_score: matchScore,
                    matched_skills: matchedSkills,
                    missing_skills: missingSkills,
                    location_match: locationMatch,
                },
            },
            { upsert: true, new: true, runValidators: true }
        );

        results.push({
            id: result._id.toString(),
            job_id: job._id.toString(),
            candidate_id: candidate._id.toString(),
            candidate_name: candidate.name,
            match_score: matchScore,
            matched_skills: matchedSkills,
            missing_skills: missingSkills,
            location_match: locationMatch,
        });
    }

    results.sort((left, right) => right.match_score - left.match_score);

    return {
        success: true as const,
        message: "Candidate screening completed successfully",
        results,
        total: results.length,
    };
};

export const getCandidateScreeningResults = async (job_id: string, actor: { role: "admin" | "recruiter"; company_id: string | null }) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const job = await Job.findById(job_id);
    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    if (actor.role === "recruiter" &&
        (!actor.company_id || job.company_id.toString() !== actor.company_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const results = await ScreeningResult.find({ job_id }).sort({ match_score: -1, updatedAt: -1 });
    const candidateIds = results.map((result) => result.candidate_id);
    const candidates = await User.find({ _id: { $in: candidateIds } }).select("name");
    const candidateNameById = new Map(candidates.map((candidate) => [candidate._id.toString(), candidate.name]));

    return {
        success: true as const,
        message: "Screening results fetched successfully",
        results: results.map((result): ScreeningResultResponse => ({
            id: result._id.toString(),
            job_id: result.job_id.toString(),
            candidate_id: result.candidate_id.toString(),
            candidate_name: candidateNameById.get(result.candidate_id.toString()) ?? null,
            match_score: result.match_score,
            matched_skills: result.matched_skills,
            missing_skills: result.missing_skills,
            location_match: result.location_match,
        })),
        total: results.length,
    };
};
