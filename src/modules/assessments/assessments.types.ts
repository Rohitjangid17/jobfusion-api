export interface AssessmentResponse {
    id: string;
    job_id: string;
    title: string;
    duration_minutes: number;
    pass_score: number;
    questions: Question[];
    is_active: boolean;
}

export interface Question {
    id: string;
    question: string;
    options: string[];
}

export interface AssessmentResultResponse {
    id: string;
    assessment_id: string;
    candidate_id: string;
    score: number;
    passed: boolean;
    submitted_at: Date;
}
