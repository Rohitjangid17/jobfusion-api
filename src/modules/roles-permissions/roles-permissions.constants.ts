import { PERMISSIONS } from "../../shared/constants/index.ts";
import type { Permission } from "./roles-permissions.types.ts";

export const BASE_ROLE_PERMISSIONS: Record<"super-admin" | "admin" | "recruiter" | "candidate", Permission[]> = {
    "super-admin": [...PERMISSIONS],
    admin: [
        "users.read",
        "users.write",
        "companies.read",
        "companies.write",
        "jobs.read",
        "jobs.write",
        "applications.read",
        "applications.write",
        "interviews.read",
        "interviews.write",
        "offers.read",
        "offers.write",
        "reports.read",
        "audit_logs.read",
    ],
    recruiter: [
        "jobs.read",
        "jobs.write",
        "applications.read",
        "applications.write",
        "interviews.read",
        "interviews.write",
        "offers.read",
        "offers.write",
        "reports.read",
    ],
    candidate: [
        "jobs.read",
        "applications.read",
        "applications.write",
        "offers.read",
        "offers.write",
    ],
};
