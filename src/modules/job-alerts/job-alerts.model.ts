import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { EMPLOYMENT_TYPES } from "../../shared/constants/index.ts";

const jobAlertSchema = new Schema(
    {
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        keywords: {
            type: String,
            trim: true,
            maxlength: 120,
        },
        location: {
            type: String,
            trim: true,
            maxlength: 150,
        },
        employment_type: {
            type: String,
            enum: EMPLOYMENT_TYPES,
        },
        salary_min: {
            type: Number,
            min: 0,
        },
        salary_max: {
            type: Number,
            min: 0,
        },
    },
    { timestamps: true }
);

jobAlertSchema.index({ candidate_id: 1, createdAt: -1 });

export type JobAlertDocument = InferSchemaType<typeof jobAlertSchema>;

const JobAlert = (mongoose.models.JobAlert as Model<JobAlertDocument> | undefined) ?? mongoose.model<JobAlertDocument>("JobAlert", jobAlertSchema);

export default JobAlert;
