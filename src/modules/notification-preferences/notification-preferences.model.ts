import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const notificationPreferencesSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        in_app: {
            type: Boolean,
            default: true,
        },
        email: {
            type: Boolean,
            default: true,
        },
        push: {
            type: Boolean,
            default: false,
        },
        application_updates: {
            type: Boolean,
            default: true,
        },
        interview_updates: {
            type: Boolean,
            default: true,
        },
        offer_updates: {
            type: Boolean,
            default: true,
        },
        job_alerts: {
            type: Boolean,
            default: true,
        },
        digest_frequency: {
            type: String,
            enum: ["none", "daily", "weekly"],
            default: "none",
        },
        quiet_hours_start: {
            type: String,
            match: /^([01]\d|2[0-3]):[0-5]\d$/,
        },
        quiet_hours_end: {
            type: String,
            match: /^([01]\d|2[0-3]):[0-5]\d$/,
        },
    },
    { timestamps: true }
);

notificationPreferencesSchema.index({ user_id: 1 }, { unique: true });

export type NotificationPreferencesDocument = InferSchemaType<typeof notificationPreferencesSchema>;

const NotificationPreferences = (mongoose.models.NotificationPreferences as Model<NotificationPreferencesDocument> | undefined) ?? mongoose.model<NotificationPreferencesDocument>("NotificationPreferences", notificationPreferencesSchema);

export default NotificationPreferences;
