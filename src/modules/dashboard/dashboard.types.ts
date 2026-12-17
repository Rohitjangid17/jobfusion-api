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

export interface RecruiterDashboardResponse {
    jobs: {
        total: number;
        open: number;
        closed: number;
        draft: number;
    };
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
    recent_applications: Array<{
        id: string;
        job_id: string;
        job_title: string | null;
        candidate_id: string;
        candidate_name: string | null;
        status: string;
        created_at: Date;
    }>;
    upcoming_interviews: Array<{
        id: string;
        application_id: string;
        scheduled_at: Date;
        duration_minutes: number;
        meeting_url: string | null;
    }>;
    pending_offers: number;
    unread_notifications: number;
}

export interface RecruiterDashboardResult {
    success: boolean;
    message: string;
    dashboard: RecruiterDashboardResponse | null;
    statusCode: number;
}

export interface AdminDashboardResponse {
    users: {
        total: number;
        super_admins: number;
        admins: number;
        recruiters: number;
        candidates: number;
    };
    companies: {
        total: number;
        active: number;
        inactive: number;
    };
    jobs: {
        total: number;
        draft: number;
        open: number;
        closed: number;
    };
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
    offers: {
        total: number;
        pending: number;
        accepted: number;
        declined: number;
        withdrawn: number;
    };
    interviews: {
        total: number;
        scheduled: number;
        completed: number;
        cancelled: number;
    };
    recent_applications: Array<{
        id: string;
        job_id: string;
        job_title: string | null;
        candidate_id: string;
        candidate_name: string | null;
        status: string;
        created_at: Date;
    }>;
    upcoming_interviews: Array<{
        id: string;
        application_id: string;
        scheduled_at: Date;
        duration_minutes: number;
        meeting_url: string | null;
    }>;
    unread_notifications: number;
}

export interface AdminDashboardResult {
    success: boolean;
    message: string;
    dashboard: AdminDashboardResponse | null;
    statusCode: number;
}
