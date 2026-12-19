export interface InterviewAvailabilityResponse {
    id: string;
    interviewer_id: string;
    date: string;
    start_time: string;
    end_time: string;
    timezone: string;
    duration_minutes: number;
    is_active: boolean;
    created_at: Date;
}
