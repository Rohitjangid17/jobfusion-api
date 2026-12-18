export const PORT = Number(process.env.PORT ?? 8080);
export const NODE_ENV = process.env.NODE_ENV || "development";
export const CLIENT_URL = process.env.CLIENT_URL;
export const MONGODB_URI = process.env.MONGODB_URI;
export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

export const USER_ROLES = ["super-admin", "admin", "recruiter", "candidate"] as const;
export const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract", "internship", "temporary",] as const;
export const JOB_STATUSES = ["draft", "open", "closed"] as const;
export const APPLICATION_STATUSES = ["submitted", "reviewing", "shortlisted", "rejected", "hired", "withdrawn",] as const;
export const INTERVIEW_STATUSES = ["scheduled", "completed", "cancelled",] as const;
export const INTERVIEW_RECOMMENDATIONS = ["proceed", "next_round", "reject",] as const;
export const OFFER_STATUSES = ["sent", "accepted", "declined", "withdrawn",] as const;
export const ONBOARDING_STATUSES = ["in_progress", "completed"] as const;
export const NOTIFICATION_RESOURCE_TYPES = ["application", "interview", "offer", "onboarding", "job",] as const;
export const AUDIT_ACTIONS = ["create", "update", "delete", "login", "logout", "read",] as const;
export const AUDIT_RESOURCE_TYPES = ["auth", "user", "company", "job", "application", "interview", "offer", "onboarding", "notification", "report", "saved-job", "job-alert", "dashboard", "audit-log",] as const;