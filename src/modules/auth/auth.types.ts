
import type { Request } from "express";

export type UserRole = "super-admin" | "admin" | "recruiter" | "candidate";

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
