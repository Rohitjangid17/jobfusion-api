import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const dataExportRequestSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "ready", "expired"],
            default: "pending",
            required: true,
        },
        download_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        expires_at: {
            type: Date,
        },
        completed_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

dataExportRequestSchema.index({ user_id: 1, createdAt: -1 });

export type DataExportRequestDocument = InferSchemaType<typeof dataExportRequestSchema>;

const DataExportRequest = (mongoose.models.DataExportRequest as Model<DataExportRequestDocument> | undefined) ?? mongoose.model<DataExportRequestDocument>("DataExportRequest", dataExportRequestSchema);

export default DataExportRequest;
