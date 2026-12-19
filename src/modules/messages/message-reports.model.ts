import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const messageReportSchema = new Schema(
    {
        reporter_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reported_user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        message_id: {
            type: Schema.Types.ObjectId,
            ref: "Message",
        },
        reason: {
            type: String,
            enum: ["spam", "harassment", "hate_speech", "inappropriate", "other"],
            required: true,
        },
        details: {
            type: String,
            trim: true,
            maxlength: 2000,
        },
        status: {
            type: String,
            enum: ["pending", "reviewed", "resolved"],
            default: "pending",
            required: true,
        },
    },
    { timestamps: true }
);

messageReportSchema.index({ status: 1, createdAt: -1 });
messageReportSchema.index({ reporter_id: 1, createdAt: -1 });

export type MessageReportDocument = InferSchemaType<typeof messageReportSchema>;

const MessageReport = (mongoose.models.MessageReport as Model<MessageReportDocument> | undefined) ?? mongoose.model<MessageReportDocument>("MessageReport", messageReportSchema);

export default MessageReport;
