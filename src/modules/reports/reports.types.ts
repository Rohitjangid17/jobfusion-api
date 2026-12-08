import type { AuthenticatedUser } from "../auth/auth.types.ts";

export type ReportsActor = Pick<AuthenticatedUser, "id" | "role" | "company_id">;

export interface HiringPipelineReport {
    jobs: {
        total: number;
        open: number;
    };
    applications: {
        total: number;
        by_status: Record<string, number>;
    };
    interviews: {
        total: number;
        by_status: Record<string, number>;
    };
    offers: {
        total: number;
        by_status: Record<string, number>;
    };
    onboarding: {
        total: number;
        by_status: Record<string, number>;
    };
}

export type HiringPipelineReportResult = | {
    success: true;
    message: string;
    report: HiringPipelineReport;
} | {
    success: false;
    statusCode: number;
    message: string;
};
