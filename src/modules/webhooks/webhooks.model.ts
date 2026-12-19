import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { WEBHOOK_EVENTS } from "../../shared/constants/index.ts";

const webhookSchema = new Schema(
    {
        owner_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        url: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2048,
        },
        events: {
            type: [String],
            enum: WEBHOOK_EVENTS,
            required: true,
        },
        secret_hash: {
            type: String,
            required: true,
            select: false,
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

webhookSchema.index({ owner_id: 1, createdAt: -1 });

export type WebhookDocument = InferSchemaType<typeof webhookSchema>;

const Webhook = (mongoose.models.Webhook as Model<WebhookDocument> | undefined) ?? mongoose.model<WebhookDocument>("Webhook", webhookSchema);

export default Webhook;
