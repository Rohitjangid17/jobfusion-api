export interface BlockedIpResponse {
    id: string;
    ip_address: string;
    reason: string;
    blocked_by: string;
    expires_at: Date | null;
    created_at: Date;
}

export interface AbuseEventResponse {
    id: string;
    ip_address: string;
    event_type: "login_failed" | "rate_limit" | "blocked_request" | "suspicious_activity";
    details: Record<string, unknown> | null;
    created_at: Date;
}
