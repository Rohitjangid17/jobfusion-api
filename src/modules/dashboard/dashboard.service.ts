import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import Interview from "../interviews/interviews.model.ts";
import Job from "../jobs/jobs.model.ts";
import { getJobRecommendations } from "../jobs/jobs.service.ts";
import Notification from "../notifications/notifications.model.ts";
import Offer from "../offers/offers.model.ts";
import SavedJob from "../saved-jobs/saved-jobs.model.ts";
import type { CandidateDashboardResponse, CandidateDashboardResult, RecruiterDashboardResponse, RecruiterDashboardResult } from "./dashboard.types.ts";

export const getCandidateDashboard = async (candidate_id: string): Promise<CandidateDashboardResult> => {
    const candidate = await User.findOne({ _id: candidate_id, role: "candidate", is_active: true, }).select("name phone location resume_url skills");

    if (!candidate) {
        return {
            success: false,
            statusCode: 404,
            message: "Candidate profile not found",
            dashboard: null,
        };
    }

    const profileFields = [
        candidate.name,
        candidate.phone,
        candidate.location,
        candidate.resume_url,
        candidate.skills?.length ? "skills" : undefined,
    ];
    const profileCompletion = Math.round(profileFields.filter((field) => typeof field === "string" && field.trim().length > 0).length / profileFields.length * 100);

    const [applications, recentApplications, savedJobsCount, unreadNotificationsCount] = await Promise.all([
        Application.find({ candidate_id }).select("status"),
        Application.find({ candidate_id }).select("job_id status createdAt").sort({ createdAt: -1, _id: -1 }).limit(5),
        SavedJob.countDocuments({ candidate_id }),
        Notification.countDocuments({ recipient_id: candidate_id, read_at: null }),
    ]);
    const recommendations = await getJobRecommendations(candidate_id);

    if (!recommendations.success) {
        return {
            success: false,
            statusCode: recommendations.statusCode,
            message: recommendations.message,
            dashboard: null,
        };
    }

    const statusCounts = {
        submitted: 0,
        reviewing: 0,
        shortlisted: 0,
        rejected: 0,
        hired: 0,
        withdrawn: 0,
    };

    for (const application of applications) {
        statusCounts[application.status] += 1;
    }

    const jobIds = recentApplications.map((application) => application.job_id);
    const jobs = await Job.find({ _id: { $in: jobIds } }).select("title");
    const jobTitleById = new Map(jobs.map((job) => [job._id.toString(), job.title]));

    const dashboard: CandidateDashboardResponse = {
        profile_completion: profileCompletion,
        applications: {
            total: applications.length,
            status_counts: statusCounts,
        },
        saved_jobs: savedJobsCount,
        unread_notifications: unreadNotificationsCount,
        recent_applications: recentApplications.map((application) => ({
            id: application._id.toString(),
            job_id: application.job_id.toString(),
            job_title: jobTitleById.get(application.job_id.toString()) ?? null,
            status: application.status,
            created_at: application.createdAt,
        })),
        recommended_jobs: recommendations.total,
    };

    return {
        success: true,
        message: "Candidate dashboard fetched successfully",
        dashboard,
        statusCode: 200,
    };
};

export const getRecruiterDashboard = async (recruiter_id: string, company_id: string | null): Promise<RecruiterDashboardResult> => {
    if (!company_id) {
        return {
            success: false,
            statusCode: 403,
            message: "Recruiter is not assigned to a company",
            dashboard: null,
        };
    }

    const jobs = await Job.find({ company_id }).select("_id title status");
    const jobIds = jobs.map((job) => job._id);

    const [applications, pendingOffersCount, unreadNotificationsCount] = await Promise.all([
        Application.find({ job_id: { $in: jobIds } }).select("candidate_id job_id status createdAt").sort({ createdAt: -1, _id: -1 }),
        Offer.countDocuments({ company_id, status: "sent" }),
        Notification.countDocuments({ recipient_id: recruiter_id, read_at: null }),
    ]);

    const applicationIds = applications.map((application) => application._id);
    const upcomingInterviews = await Interview.find({
        application_id: { $in: applicationIds },
        status: "scheduled",
        scheduled_at: { $gte: new Date() },
    }).select("application_id scheduled_at duration_minutes meeting_url").sort({ scheduled_at: 1, _id: 1 }).limit(5);

    const jobTitleById = new Map(jobs.map((job) => [job._id.toString(), job.title]));
    const candidateIds = applications.slice(0, 5).map((application) => application.candidate_id);
    const candidates = await User.find({ _id: { $in: candidateIds } }).select("name");
    const candidateNameById = new Map(candidates.map((candidate) => [candidate._id.toString(), candidate.name]));

    const jobCounts = {
        total: jobs.length,
        open: 0,
        closed: 0,
        draft: 0,
    };

    for (const job of jobs) {
        jobCounts[job.status] += 1;
    }

    const applicationStatusCounts = {
        submitted: 0,
        reviewing: 0,
        shortlisted: 0,
        rejected: 0,
        hired: 0,
        withdrawn: 0,
    };

    for (const application of applications) {
        applicationStatusCounts[application.status] += 1;
    }

    const dashboard: RecruiterDashboardResponse = {
        jobs: jobCounts,
        applications: {
            total: applications.length,
            status_counts: applicationStatusCounts,
        },
        recent_applications: applications.slice(0, 5).map((application) => ({
            id: application._id.toString(),
            job_id: application.job_id.toString(),
            job_title: jobTitleById.get(application.job_id.toString()) ?? null,
            candidate_id: application.candidate_id.toString(),
            candidate_name: candidateNameById.get(application.candidate_id.toString()) ?? null,
            status: application.status,
            created_at: application.createdAt,
        })),
        upcoming_interviews: upcomingInterviews.map((interview) => ({
            id: interview._id.toString(),
            application_id: interview.application_id.toString(),
            scheduled_at: interview.scheduled_at,
            duration_minutes: interview.duration_minutes,
            meeting_url: interview.meeting_url ?? null,
        })),
        pending_offers: pendingOffersCount,
        unread_notifications: unreadNotificationsCount,
    };

    if (!dashboard) {
        return {
            success: false,
            statusCode: 500,
            message: "Dashboard result is missing dashboard data",
            dashboard: null,
        };
    }

    return {
        success: true,
        message: "Recruiter dashboard fetched successfully",
        dashboard,
        statusCode: 200,
    };
};
