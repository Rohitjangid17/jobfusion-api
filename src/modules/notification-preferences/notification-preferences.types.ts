export interface NotificationPreferencesResponse {
    in_app: boolean;
    email: boolean;
    push: boolean;
    application_updates: boolean;
    interview_updates: boolean;
    offer_updates: boolean;
    job_alerts: boolean;
    digest_frequency: "none" | "daily" | "weekly";
    quiet_hours_start: string | null;
    quiet_hours_end: string | null;
    updated_at: Date;
}
