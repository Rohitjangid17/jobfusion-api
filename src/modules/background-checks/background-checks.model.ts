import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const backgroundCheckSchema = new Schema(
    {
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        application_id: {
            type: Schema.Types.ObjectId,
            ref: "Application",
            required: true,
        },
        created_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        provider: {
            type: String,
            trim: true,
            maxlength: 100,
        },
        status: {
            type: String,
            enum: ["pending", "in_progress", "completed", "failed", "cancelled"],
            default: "pending",
            required: true,
        },
        consent_given: {
            type: Boolean,
            default: false,
            required: true,
        },
        consented_at: {
            type: Date,
        },
        report_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        expires_at: {
            type: Date,
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 5000,
        },
    },
    { timestamps: true }
);

backgroundCheckSchema.index({ candidate_id: 1, createdAt: -1 });
backgroundCheckSchema.index({ company_id: 1, status: 1, createdAt: -1 });
backgroundCheckSchema.index({ application_id: 1 }, { unique: true });

export type BackgroundCheckDocument = InferSchemaType<typeof backgroundCheckSchema>;
const BackgroundCheck = (mongoose.models.BackgroundCheck as Model<BackgroundCheckDocument> | undefined) ?? mongoose.model<BackgroundCheckDocument>("BackgroundCheck", backgroundCheckSchema);

export default BackgroundCheck;
