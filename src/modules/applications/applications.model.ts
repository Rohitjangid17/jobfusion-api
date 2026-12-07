import mongoose, { Schema, type Model } from "mongoose";
import { APPLICATION_STATUSES } from "../../shared/constants/index.ts";
import type { ApplicationDocument } from "./applications.types.ts";

export const applicationSchema = new Schema(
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
        cover_letter: {
            type: String,
            trim: true,
            maxlength: 5000,
        },
        status: {
            type: String,
            enum: APPLICATION_STATUSES,
            default: "submitted",
            required: true,
        },
    },
    { timestamps: true }
);

applicationSchema.index({ candidate_id: 1, createdAt: -1 });
applicationSchema.index({ job_id: 1, status: 1, createdAt: -1 });

const Application = (mongoose.models.Application as Model<ApplicationDocument> | undefined) ?? mongoose.model<ApplicationDocument>("Application", applicationSchema);

export default Application;
