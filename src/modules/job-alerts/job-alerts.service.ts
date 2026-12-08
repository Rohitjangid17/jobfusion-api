import mongoose, { type HydratedDocument } from "mongoose";
import type { JobDocument } from "../jobs/jobs.model.ts";
import Notification from "../notifications/notifications.model.ts";
import JobAlert, { type JobAlertDocument } from "./job-alerts.model.ts";
import type { CreateJobAlertInput, JobAlertResponse } from "./job-alerts.types.ts";

export const createJobAlert = async (candidate_id: string, input: CreateJobAlertInput) => {
    const alert = await JobAlert.create({
        candidate_id: new mongoose.Types.ObjectId(candidate_id),
        ...(input.keywords === undefined ? {} : { keywords: input.keywords }),
        ...(input.location === undefined ? {} : { location: input.location }),
        ...(input.employment_type === undefined ? {} : { employment_type: input.employment_type }),
        ...(input.salary_min === undefined ? {} : { salary_min: input.salary_min }),
        ...(input.salary_max === undefined ? {} : { salary_max: input.salary_max }),
    });

    return {
        success: true as const,
        message: "Job alert created successfully",
        job_alert: {
            id: alert._id.toString(),
            keywords: alert.keywords ?? null,
            location: alert.location ?? null,
            employment_type: alert.employment_type ?? null,
            salary_min: alert.salary_min ?? null,
            salary_max: alert.salary_max ?? null,
            created_at: alert.createdAt,
        } satisfies JobAlertResponse,
    };
};

export const getJobAlertList = async (candidate_id: string) => {
    const alerts = await JobAlert.find({ candidate_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Job alerts fetched successfully",
        job_alerts: alerts.map((alert): JobAlertResponse => ({
            id: alert._id.toString(),
            keywords: alert.keywords ?? null,
            location: alert.location ?? null,
            employment_type: alert.employment_type ?? null,
            salary_min: alert.salary_min ?? null,
            salary_max: alert.salary_max ?? null,
            created_at: alert.createdAt,
        })),
        total: alerts.length,
    };
};

export const deleteJobAlert = async (candidate_id: string, alert_id: string | string[] | undefined) => {
    if (typeof alert_id !== "string" || !mongoose.isValidObjectId(alert_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job alert not found",
        };
    }

    const alert = await JobAlert.findOneAndDelete({ _id: alert_id, candidate_id });

    if (!alert) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Job alert not found",
        };
    }

    return {
        success: true as const,
        message: "Job alert deleted successfully",
    };
};

const matchesJobAlert = (alert: Pick<JobAlertDocument, "keywords" | "location" | "employment_type" | "salary_min" | "salary_max">, job: HydratedDocument<JobDocument>): boolean => {
    const searchableText = `${job.title} ${job.description} ${job.skills.join(" ")}`.toLocaleLowerCase();

    if (alert.keywords && !searchableText.includes(alert.keywords.toLocaleLowerCase())) {
        return false;
    }

    if (alert.location && !job.location.toLocaleLowerCase().includes(alert.location.toLocaleLowerCase())) {
        return false;
    }

    if (alert.employment_type && alert.employment_type !== job.employment_type) {
        return false;
    }

    if (alert.salary_min != null && (job.salary_max == null || job.salary_max < alert.salary_min)) {
        return false;
    }

    if (alert.salary_max != null && (job.salary_min == null || job.salary_min > alert.salary_max)) {
        return false;
    }

    return true;
};

export const notifyMatchingJobAlerts = async (job: HydratedDocument<JobDocument>): Promise<void> => {
    const alerts = await JobAlert.find({});
    const candidateIds = new Map<string, mongoose.Types.ObjectId>();

    for (const alert of alerts) {
        if (matchesJobAlert(alert, job)) {
            candidateIds.set(alert.candidate_id.toString(), alert.candidate_id);
        }
    }

    if (candidateIds.size === 0) {
        return;
    }

    await Notification.insertMany(
        Array.from(candidateIds.values(), (candidate_id) => ({
            recipient_id: candidate_id,
            title: "New job matches your alert",
            message: `${job.title} is now open and matches your job alert.`,
            resource_type: "job" as const,
            resource_id: job._id,
            read_at: null,
        }))
    );
};
