import type { WEBHOOK_EVENTS } from "../../shared/constants/index.ts";

export interface WebhookResponse {
    id: string;
    url: string;
    events: WebhookEvent[];
    is_active: boolean;
    created_at: Date;
}

export interface WebhookDeliveryResponse {
    id: string;
    event: WebhookEvent;
    status: "pending" | "success" | "failed";
    status_code: number | null;
    response_body: string | null;
    attempts: number;
    delivered_at: Date | null;
    created_at: Date;
}

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];