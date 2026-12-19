export interface DataExportRequestResponse {
    id: string;
    status: "pending" | "ready" | "expired";
    download_url: string | null;
    expires_at: Date | null;
    completed_at: Date | null;
    created_at: Date;
}

export interface PrivacyConsentsResponse {
    analytics: boolean;
    marketing: boolean;
    personalization: boolean;
    data_processing: boolean;
    updated_at: Date;
}
