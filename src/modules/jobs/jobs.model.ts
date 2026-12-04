import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { EMPLOYMENT_TYPES, JOB_STATUSES } from "../../shared/constants/index.ts";

const jobSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 20,
            maxlength: 20000,
        },
        location: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150,
        },
        employment_type: {
            type: String,
            required: true,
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
        skills: {
            type: [String],
            default: [],
        },
        status: {
            type: String,
            required: true,
            enum: JOB_STATUSES,
            default: "draft",
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        recruiter_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

jobSchema.index({ company_id: 1, status: 1, createdAt: -1 });
jobSchema.index({ recruiter_id: 1, createdAt: -1 });

export type JobDocument = InferSchemaType<typeof jobSchema>;

const Job = (mongoose.models.Job as Model<JobDocument> | undefined) ?? mongoose.model<JobDocument>("Job", jobSchema);

export default Job;
