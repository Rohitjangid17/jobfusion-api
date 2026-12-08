import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { NOTIFICATION_RESOURCE_TYPES } from "../../shared/constants/index.ts";

const notificationSchema = new Schema(
    {
        recipient_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000,
        },
        resource_type: {
            type: String,
            enum: NOTIFICATION_RESOURCE_TYPES,
            required: true,
        },
        resource_id: {
            type: Schema.Types.ObjectId,
            required: true,
        },
        read_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

notificationSchema.index({ recipient_id: 1, read_at: 1, createdAt: -1 });

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;

const Notification = (mongoose.models.Notification as Model<NotificationDocument> | undefined) ?? mongoose.model<NotificationDocument>("Notification", notificationSchema);

export default Notification;
