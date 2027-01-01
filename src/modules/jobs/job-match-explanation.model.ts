import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const jobMatchExplanationSchema = new Schema(
    {
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        job_id: {
            type: Schema.Types.ObjectId,
            ref: "Job",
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
        strengths: {
            type: [String],
            default: [],
        },
        gaps: {
            type: [String],
            default: [],
        },
        location_match: {
            type: Boolean,
            default: false,
        },
        explanation: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000,
        },
    },
    { timestamps: true }
);

jobMatchExplanationSchema.index({ candidate_id: 1, job_id: 1 }, { unique: true });

export type JobMatchExplanationDocument = InferSchemaType<typeof jobMatchExplanationSchema>;

const JobMatchExplanation = (mongoose.models.JobMatchExplanation as Model<JobMatchExplanationDocument> | undefined) ?? mongoose.model<JobMatchExplanationDocument>("JobMatchExplanation", jobMatchExplanationSchema);

export default JobMatchExplanation;
