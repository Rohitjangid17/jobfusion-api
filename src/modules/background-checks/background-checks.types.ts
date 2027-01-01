export interface BackgroundCheckResponse {
    id: string;
    candidate_id: string;
    company_id: string;
    application_id: string;
    created_by: string;
    provider: string | null;
    status: "pending" | "in_progress" | "completed" | "failed" | "cancelled";
    consent_given: boolean;
    consented_at: Date | null;
    report_url: string | null;
    expires_at: Date | null;
    notes: string | null;
    created_at: Date;
}
