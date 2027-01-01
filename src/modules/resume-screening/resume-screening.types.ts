export interface ResumeParseResponse {
    id: string;
    candidate_id: string;
    resume_url: string;
    parsed_skills: string[];
    summary: string | null;
    created_at: Date;
}

export interface ScreeningResultResponse {
    id: string;
    job_id: string;
    candidate_id: string;
    candidate_name: string | null;
    match_score: number;
    matched_skills: string[];
    missing_skills: string[];
    location_match: boolean;
}
