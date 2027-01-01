import mongoose from "mongoose";
import Company from "../companies/companies.model.ts";
import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import Job from "./jobs.model.ts";
import JobMatchExplanation from "./job-match-explanation.model.ts";
import type { CreateJobInput, JobActor, JobFilter, JobListQuery, JobResponse, RecommendedJobResponse, UpdateJobInput } from "./jobs.types.ts";
import { notifyMatchingJobAlerts } from "../job-alerts/job-alerts.service.ts";

export const createNewJob = async (input: CreateJobInput, actor: JobActor) => {
    let recruiterId: string;
    let companyId: string;

    if (actor.role === "admin") {
        if (!input.recruiter_id) {
            return {
                success: false as const,
                statusCode: 400,
                message: "recruiter_id is required when an admin creates a job",
            };
        }

        recruiterId = input.recruiter_id;
        const recruiter = await User.findOne({ _id: recruiterId, role: "recruiter", is_active: true });

        if (!recruiter?.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Active recruiter with a company assignment not found",
            };
        }

        companyId = recruiter.company_id.toString();
    } else {
        if (input.recruiter_id !== undefined) {
            return {
                success: false as const,
                statusCode: 400,
                message: "Recruiters cannot assign jobs to another recruiter",
            };
        }

        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }

        recruiterId = actor.id;
        companyId = actor.company_id;
    }

    const company = await Company.findOne({ _id: companyId, is_active: true });

    if (!company) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Active company not found",
        };
    }

    const job = await Job.create({
        title: input.title,
        description: input.description,
        location: input.location,
        employment_type: input.employment_type,
        ...(input.salary_min === undefined ? {} : { salary_min: input.salary_min }),
        ...(input.salary_max === undefined ? {} : { salary_max: input.salary_max }),
        skills: input.skills,
        status: input.status,
        company_id: company._id,
        recruiter_id: new mongoose.Types.ObjectId(recruiterId),
    });

    if (job.status === "open") {
        await notifyMatchingJobAlerts(job);
    }

    return {
        success: true as const,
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
    };
};

export const getJobList = async (actor: JobActor, query: JobListQuery) => {
    const filter: JobFilter = {};

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }
        filter.company_id = actor.company_id;
    } else if (actor.role === "candidate") {
        filter.status = "open";
        const activeCompanies = await Company.find({ is_active: true }).select("_id");
        filter.company_id = { $in: activeCompanies.map((company) => company._id) };
    }

    if (query.keyword) {
        const keywordPattern = new RegExp(query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [{ title: keywordPattern }, { description: keywordPattern }, { skills: keywordPattern }];
    }

    if (query.location) {
        filter.location = new RegExp(query.location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    if (query.employment_type) filter.employment_type = query.employment_type;
    if (query.salary_min !== undefined) filter.salary_max = { $gte: query.salary_min };
    if (query.salary_max !== undefined) filter.salary_min = { $lte: query.salary_max };

    const skip = (query.page - 1) * query.limit;
    const [jobs, total] = await Promise.all([Job.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(query.limit), Job.countDocuments(filter)]);

    return {
        success: true as const,
        jobs: jobs.map((job): JobResponse => ({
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
        })),
        total,
        page: query.page,
        limit: query.limit,
    };
};

export const getJobRecommendations = async (candidate_id: string) => {
    const candidate = await User.findOne({ _id: candidate_id, role: "candidate", is_active: true }).select("skills location");

    if (!candidate) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate profile not found"
        };
    }

    const candidateSkills = [...new Set((candidate.skills ?? []).map((skill) => skill.trim()).filter(Boolean))];
    const candidateLocation = candidate.location?.trim() ?? "";

    if (candidateSkills.length === 0 && candidateLocation.length === 0) {
        return {
            success: true as const,
            message: "Add skills or a location to your profile to get job recommendations",
            jobs: [],
            total: 0
        };
    }

    const [activeCompanies, appliedJobIds] = await Promise.all([Company.find({ is_active: true }).select("_id"), Application.distinct("job_id", { candidate_id })]);

    const criteria: Array<{ skills?: RegExp; location?: RegExp }> = candidateSkills.map((skill) => ({
        skills: new RegExp(`^${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    }));

    if (candidateLocation) {
        criteria.push({ location: new RegExp(candidateLocation.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), });
    }

    const jobs = await Job.find({
        status: "open",
        company_id: { $in: activeCompanies.map((company) => company._id) },
        _id: { $nin: appliedJobIds },
        $or: criteria,
    }).sort({ createdAt: -1, _id: -1 });

    const hasSkills = candidateSkills.length > 0;
    const hasLocation = candidateLocation.length > 0;
    const skillWeight = hasSkills ? (hasLocation ? 0.8 : 1) : 0;
    const locationWeight = hasLocation ? (hasSkills ? 0.2 : 1) : 0;

    const recommendedJobs = jobs.map((job): RecommendedJobResponse => {
        const jobSkills = new Set(job.skills.map((skill) => skill.trim().toLocaleLowerCase()));
        const matchedSkills = candidateSkills.filter((skill) => jobSkills.has(skill.toLocaleLowerCase()));
        const locationMatch = hasLocation && job.location.toLocaleLowerCase().includes(candidateLocation.toLocaleLowerCase());
        const skillScore = hasSkills ? matchedSkills.length / candidateSkills.length : 0;
        const matchScore = Math.round(skillScore * skillWeight * 100 + (locationMatch ? locationWeight * 100 : 0));

        return {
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
            match_score: matchScore,
            matched_skills: matchedSkills,
            location_match: locationMatch,
        };
    }).sort((left, right) => right.match_score - left.match_score);

    return {
        success: true as const,
        message: "Recommended jobs fetched successfully",
        jobs: recommendedJobs,
        total: recommendedJobs.length
    };
};

export const getJobMatchExplanation = async (candidate_id: string, job_id: string, regenerate: boolean = false) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const [candidate, job] = await Promise.all([
        User.findOne({ _id: candidate_id, role: "candidate", is_active: true }).select("name skills location"),
        Job.findOne({ _id: job_id, status: "open" }),
    ]);

    if (!candidate) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Candidate profile not found",
        };
    }

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found",
        };
    }

    const company = await Company.findOne({ _id: job.company_id, is_active: true });
    if (!company) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Open job not found",
        };
    }

    if (!regenerate) {
        const savedExplanation = await JobMatchExplanation.findOne({
            candidate_id,
            job_id,
        });
        if (savedExplanation) {
            return {
                success: true as const,
                message: "Job match explanation fetched successfully",
                explanation: {
                    job_id: savedExplanation.job_id.toString(),
                    job_title: job.title,
                    match_score: savedExplanation.match_score,
                    matched_skills: savedExplanation.matched_skills,
                    missing_skills: savedExplanation.missing_skills,
                    strengths: savedExplanation.strengths,
                    gaps: savedExplanation.gaps,
                    location_match: savedExplanation.location_match,
                    explanation: savedExplanation.explanation,
                },
            };
        }
    }

    const candidateSkills = [...new Set((candidate.skills ?? []).map((skill) => skill.trim()).filter(Boolean))];
    const candidateLocation = candidate.location?.trim() ?? "";
    const normalizedCandidateSkills = candidateSkills.map((skill) => skill.toLocaleLowerCase());
    const jobSkills = [...new Set(job.skills.map((skill) => skill.trim()).filter(Boolean))];

    const matchedSkills = jobSkills.filter((skill) => normalizedCandidateSkills.includes(skill.toLocaleLowerCase()));
    const missingSkills = jobSkills.filter((skill) => !normalizedCandidateSkills.includes(skill.toLocaleLowerCase()));
    const locationMatch = Boolean(candidateLocation && job.location.toLocaleLowerCase().includes(candidateLocation.toLocaleLowerCase()));
    const skillScore = jobSkills.length > 0 ? matchedSkills.length / jobSkills.length : (candidateSkills.length > 0 ? 1 : 0);
    const matchScore = Math.round(skillScore * (candidateLocation ? 80 : 100) + (locationMatch ? 20 : 0));

    const strengths = matchedSkills.length > 0 ? [`Matches ${matchedSkills.length} required skill(s): ${matchedSkills.join(", ")}`] : ["Profile does not match any listed required skills"];
    const gaps = missingSkills.length > 0 ? [`Improve or add ${missingSkills.length} missing skill(s): ${missingSkills.join(", ")}`] : ["No required skill gaps found"];

    if (locationMatch) {
        strengths.push(`Location matches: ${job.location}`);
    } else if (candidateLocation) {
        gaps.push(`Job location differs from profile location: ${candidateLocation}`);
    } else {
        gaps.push("Add a profile location for a stronger location match");
    }

    const explanation = matchedSkills.length > 0 ? `You match ${matchedSkills.length} of ${jobSkills.length} required skill(s).` : "Your profile does not currently match the job's listed skills.";

    const savedExplanation = await JobMatchExplanation.findOneAndUpdate({ candidate_id, job_id }, {
        $set: {
            match_score: matchScore,
            matched_skills: matchedSkills,
            missing_skills: missingSkills,
            strengths,
            gaps,
            location_match: locationMatch,
            explanation,
        },
    }, { upsert: true, new: true, runValidators: true });

    return {
        success: true as const,
        message: regenerate ? "Job match explanation regenerated successfully" : "Job match explanation fetched successfully",
        explanation: {
            id: savedExplanation._id.toString(),
            job_id: job._id.toString(),
            job_title: job.title,
            match_score: savedExplanation.match_score,
            matched_skills: savedExplanation.matched_skills,
            missing_skills: savedExplanation.missing_skills,
            strengths: savedExplanation.strengths,
            gaps: savedExplanation.gaps,
            location_match: savedExplanation.location_match,
            explanation: savedExplanation.explanation,
        },
    };
};

export const getCandidateMatchSummary = async (candidate_id: string) => {
    const recommendations = await getJobRecommendations(candidate_id);
    if (!recommendations.success) {
        return recommendations;
    }

    const topJobs = recommendations.jobs.slice(0, 5).map((job) => ({
        job_id: job.id,
        title: job.title,
        match_score: job.match_score,
        matched_skills: job.matched_skills,
        location_match: job.location_match,
    }));

    return {
        success: true as const,
        message: "Candidate match summary fetched successfully",
        summary: {
            top_matches: topJobs,
            total_recommended_jobs: recommendations.total,
        },
    };
};

export const getSingleJobById = async (job_id: string, actor: JobActor) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const filter: JobFilter = { _id: job_id };

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }
        filter.company_id = actor.company_id;
    } else if (actor.role === "candidate") {
        filter.status = "open";
    }

    const job = await Job.findOne(filter);

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    if (actor.role === "candidate") {
        const company = await Company.findOne({ _id: job.company_id, is_active: true });

        if (!company) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Job not found",
            };
        }
    }

    return {
        success: true as const,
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
    };
};

export const updateJob = async (job_id: string, input: UpdateJobInput, actor: JobActor) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    if (actor.role === "recruiter" && input.recruiter_id !== undefined) {
        return {
            success: false as const,
            statusCode: 403,
            message: "Recruiters cannot reassign jobs to another recruiter",
        };
    }

    const filter: JobFilter = { _id: job_id };

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }
        filter.company_id = actor.company_id;
    }

    const job = await Job.findOne(filter);

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const wasOpen = job.status === "open";
    const salaryMin = input.salary_min ?? job.salary_min ?? undefined;
    const salaryMax = input.salary_max ?? job.salary_max ?? undefined;

    if (salaryMin !== undefined && salaryMax !== undefined && salaryMin > salaryMax) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Minimum salary cannot exceed maximum salary",
        };
    }

    if (input.recruiter_id !== undefined) {
        const recruiter = await User.findOne({ _id: input.recruiter_id, role: "recruiter", is_active: true });

        if (!recruiter?.company_id) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Active recruiter with a company assignment not found",
            };
        }

        const company = await Company.findOne({ _id: recruiter.company_id, is_active: true });

        if (!company) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Active company not found",
            };
        }

        job.recruiter_id = recruiter._id;
        job.company_id = recruiter.company_id;
    }

    if (input.title !== undefined) job.title = input.title;
    if (input.description !== undefined) job.description = input.description;
    if (input.location !== undefined) job.location = input.location;
    if (input.employment_type !== undefined) job.employment_type = input.employment_type;
    if (input.salary_min !== undefined) job.salary_min = input.salary_min;
    if (input.salary_max !== undefined) job.salary_max = input.salary_max;
    if (input.skills !== undefined) job.skills = input.skills;
    if (input.status !== undefined) job.status = input.status;

    await job.save();

    if (!wasOpen && job.status === "open") {
        await notifyMatchingJobAlerts(job);
    }

    return {
        success: true as const,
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
    };
};

export const closeJob = async (job_id: string, actor: JobActor) => {
    if (!mongoose.isValidObjectId(job_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    const filter: JobFilter = { _id: job_id };

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false as const,
                statusCode: 403,
                message: "Recruiter is not assigned to a company",
            };
        }
        filter.company_id = actor.company_id;
    }

    const job = await Job.findOneAndUpdate(filter, { $set: { status: "closed" } }, { new: true, runValidators: true });

    if (!job) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job not found",
        };
    }

    return {
        success: true as const,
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
    };
};
