import User from "../auth/auth.model.ts";
import Application from "../applications/applications.model.ts";
import Job from "../jobs/jobs.model.ts";
import { getJobRecommendations } from "../jobs/jobs.service.ts";
import Notification from "../notifications/notifications.model.ts";
import SavedJob from "../saved-jobs/saved-jobs.model.ts";
import type { CandidateDashboardResponse, CandidateDashboardResult } from "./dashboard.types.ts";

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

    const profileFields = [candidate.name, candidate.phone, candidate.location, candidate.resume_url, candidate.skills?.length ? "skills" : undefined,];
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
        message: "Candidate dashboard fetched successfully",
        dashboard,
        statusCode: 200,
    };
};
