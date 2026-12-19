import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { WEBHOOK_EVENTS } from "../../shared/constants/index.ts";

const webhookDeliverySchema = new Schema(
    {
        webhook_id: {
            type: Schema.Types.ObjectId,
            ref: "Webhook",
            required: true,
        },
        event: {
            type: String,
            enum: WEBHOOK_EVENTS,
            required: true,
        },
        payload: {
            type: Schema.Types.Mixed,
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "success", "failed"],
            default: "pending",
            required: true,
        },
        status_code: {
            type: Number,
        },
        response_body: {
            type: String,
            maxlength: 5000,
        },
        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },
        delivered_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

webhookDeliverySchema.index({ webhook_id: 1, createdAt: -1 });

export type WebhookDeliveryDocument = InferSchemaType<typeof webhookDeliverySchema>;

const WebhookDelivery = (mongoose.models.WebhookDelivery as Model<WebhookDeliveryDocument> | undefined) ?? mongoose.model<WebhookDeliveryDocument>("WebhookDelivery", webhookDeliverySchema);

export default WebhookDelivery;
