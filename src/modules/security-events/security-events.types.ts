import type { SecurityEventDocument } from "./security-events.model.ts";

export interface SecurityEventResponse {
    id: string;
    event_type: SecurityEventDocument["event_type"];
    success: boolean;
    ip_address: string;
    user_agent: string;
    details: Record<string, unknown> | null;
    created_at: Date;
}
