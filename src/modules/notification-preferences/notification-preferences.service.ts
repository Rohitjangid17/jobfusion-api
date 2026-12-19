import NotificationPreferences from "./notification-preferences.model.ts";
import type { NotificationPreferencesResponse } from "./notification-preferences.types.ts";
import type { UpdateNotificationPreferencesInput } from "./notification-preferences.validation.ts";

const toResponse = (preferences: {
    in_app: boolean;
    email: boolean;
    push: boolean;
    application_updates: boolean;
    interview_updates: boolean;
    offer_updates: boolean;
    job_alerts: boolean;
    digest_frequency: "none" | "daily" | "weekly";
    quiet_hours_start?: string | null;
    quiet_hours_end?: string | null;
    updatedAt: Date;
}): NotificationPreferencesResponse => ({
    in_app: preferences.in_app,
    email: preferences.email,
    push: preferences.push,
    application_updates: preferences.application_updates,
    interview_updates: preferences.interview_updates,
    offer_updates: preferences.offer_updates,
    job_alerts: preferences.job_alerts,
    digest_frequency: preferences.digest_frequency,
    quiet_hours_start: preferences.quiet_hours_start ?? null,
    quiet_hours_end: preferences.quiet_hours_end ?? null,
    updated_at: preferences.updatedAt,
});

export const getNotificationPreferences = async (user_id: string) => {
    let preferences = await NotificationPreferences.findOne({ user_id });

    if (!preferences) {
        preferences = await NotificationPreferences.create({ user_id });
    }

    return {
        success: true as const,
        message: "Notification preferences fetched successfully",
        preferences: toResponse(preferences),
    };
};

export const updateNotificationPreferences = async (user_id: string, input: UpdateNotificationPreferencesInput) => {
    const preferences = await NotificationPreferences.findOneAndUpdate(
        { user_id },
        { $set: input },
        { upsert: true, new: true, runValidators: true }
    );

    return {
        success: true as const,
        message: "Notification preferences updated successfully",
        preferences: toResponse(preferences),
    };
};

export const resetNotificationPreferences = async (user_id: string) => {
    const preferences = await NotificationPreferences.findOneAndUpdate(
        { user_id },
        {
            $set: {
                in_app: true,
                email: true,
                push: false,
                application_updates: true,
                interview_updates: true,
                offer_updates: true,
                job_alerts: true,
                digest_frequency: "none",
                quiet_hours_start: null,
                quiet_hours_end: null,
            },
        },
        { upsert: true, new: true, runValidators: true }
    );

    return {
        success: true as const,
        message: "Notification preferences reset successfully",
        preferences: toResponse(preferences),
    };
};
