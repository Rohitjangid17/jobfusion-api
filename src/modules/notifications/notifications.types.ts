import type { AuthenticatedUser } from "../auth/auth.types.ts";
import type { NotificationDocument } from "./notifications.model.ts";

export type NotificationActor = Pick<AuthenticatedUser, "id" | "role">;

export interface NotificationResponse {
    id: string;
    title: string;
    message: string;
    resource_type: NotificationDocument["resource_type"];
    resource_id: string;
    read_at: Date | null;
    created_at: Date;
}
