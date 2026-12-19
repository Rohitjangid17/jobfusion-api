import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const securityEventSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        event_type: {
            type: String,
            enum: ["login", "login_failed", "password_changed", "email_changed", "2fa_enabled", "2fa_disabled", "device_revoked", "account_deactivated", "account_deleted"],
            required: true,
        },
        success: {
            type: Boolean,
            required: true,
        },
        ip_address: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        user_agent: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        details: {
            type: Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

securityEventSchema.index({ user_id: 1, createdAt: -1 });

export type SecurityEventDocument = InferSchemaType<typeof securityEventSchema>;

const SecurityEvent = (mongoose.models.SecurityEvent as Model<SecurityEventDocument> | undefined) ?? mongoose.model<SecurityEventDocument>("SecurityEvent", securityEventSchema);

export default SecurityEvent;
