
import type { Request } from "express";
import type { USER_ROLES } from "../../shared/constants/index.ts";

export type UserRole = (typeof USER_ROLES)[number];

export interface AccessTokenPayload {
    id: string;
    role: UserRole;
    company_id: string | null;
}

export interface AuthenticatedUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    company_id: string | null;
}

export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}

export interface AuthSessionResponse {
    id: string;
    ip_address: string;
    user_agent: string;
    expires_at: Date;
    revoked_at: Date | null;
    created_at: Date;
}

export interface AuthDeviceResponse {
    id: string;
    ip_address: string;
    user_agent: string;
    is_trusted: boolean;
    expires_at: Date;
    created_at: Date;
}

export interface EmailVerificationStatus {
    email: string;
    email_verified: boolean;
}

export interface EmailChangeStatus {
    current_email: string;
    pending_email: string | null;
    pending_email_expires_at: Date | null;
}
