import type { JobResponse } from "../jobs/jobs.types.ts";
export type { CreateSavedJobInput } from "./saved-jobs.validation.ts";

export interface SavedJobResponse {
    id: string;
    saved_at: Date;
    job: JobResponse;
}
