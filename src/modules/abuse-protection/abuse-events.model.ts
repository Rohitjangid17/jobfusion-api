import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const abuseEventSchema = new Schema(
    {
        ip_address: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        event_type: {
            type: String,
            enum: ["login_failed", "rate_limit", "blocked_request", "suspicious_activity"],
            required: true,
        },
        details: {
            type: Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

abuseEventSchema.index({ ip_address: 1, createdAt: -1 });
abuseEventSchema.index({ createdAt: -1, _id: -1 });

export type AbuseEventDocument = InferSchemaType<typeof abuseEventSchema>;

const AbuseEvent = (mongoose.models.AbuseEvent as Model<AbuseEventDocument> | undefined) ?? mongoose.model<AbuseEventDocument>("AbuseEvent", abuseEventSchema);

export default AbuseEvent;
