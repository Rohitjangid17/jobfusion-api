import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const resumeParseSchema = new Schema(
    {
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        resume_url: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2048,
        },
        parsed_skills: {
            type: [String],
            default: [],
        },
        summary: {
            type: String,
            trim: true,
            maxlength: 5000,
        },
    },
    { timestamps: true }
);

resumeParseSchema.index({ candidate_id: 1, createdAt: -1 });

const screeningResultSchema = new Schema(
    {
        job_id: {
            type: Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        match_score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        matched_skills: {
            type: [String],
            default: [],
        },
        missing_skills: {
            type: [String],
            default: [],
        },
        location_match: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

screeningResultSchema.index({ job_id: 1, candidate_id: 1 }, { unique: true });
screeningResultSchema.index({ job_id: 1, match_score: -1 });

export type ResumeParseDocument = InferSchemaType<typeof resumeParseSchema>;
export type ScreeningResultDocument = InferSchemaType<typeof screeningResultSchema>;

const ResumeParse = (mongoose.models.ResumeParse as Model<ResumeParseDocument> | undefined) ?? mongoose.model<ResumeParseDocument>("ResumeParse", resumeParseSchema);
export const ScreeningResult = (mongoose.models.ScreeningResult as Model<ScreeningResultDocument> | undefined) ?? mongoose.model<ScreeningResultDocument>("ScreeningResult", screeningResultSchema);

export default ResumeParse;
