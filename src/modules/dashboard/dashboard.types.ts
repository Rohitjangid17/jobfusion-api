export interface CandidateDashboardResponse {
    profile_completion: number;
    applications: {
        total: number;
        status_counts: {
            submitted: number;
            reviewing: number;
            shortlisted: number;
            rejected: number;
            hired: number;
            withdrawn: number;
        };
    };
    saved_jobs: number;
    unread_notifications: number;
    recent_applications: Array<{
        id: string;
        job_id: string;
        job_title: string | null;
        status: string;
        created_at: Date;
    }>;
    recommended_jobs: number;
}

export interface CandidateDashboardResult {
    success: boolean;
    message: string;
    dashboard: CandidateDashboardResponse | null;
    statusCode: number;
}

export interface CandidateDashboardRecommendationSuccess {
    success: true;
    message: string;
    jobs: unknown[];
    total: number;
}

export interface CandidateDashboardRecommendationFailure {
    success: false;
    statusCode: number;
    message: string;
}

export interface CandidateDashboardRecommendationResult {
    success: boolean;
    message: string;
    jobs?: unknown[];
    total?: number;
    statusCode?: number;
}
