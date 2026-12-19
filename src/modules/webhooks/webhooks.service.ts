import { createHash, createHmac, randomBytes } from "crypto";
import mongoose from "mongoose";
import Webhook from "./webhooks.model.ts";
import WebhookDelivery from "./webhook-deliveries.model.ts";
import type { WebhookDeliveryResponse, WebhookEvent, WebhookResponse } from "./webhooks.types.ts";
import type { CreateWebhookInput, UpdateWebhookInput } from "./webhooks.validation.ts";

const deliverWebhook = async (webhook: { url: string; secret_hash: string }, event: WebhookEvent, payload: Record<string, unknown>) => {
    const body = JSON.stringify({
        event,
        payload,
        timestamp: new Date().toISOString(),
    });
    const signature = createHmac("sha256", webhook.secret_hash).update(body).digest("hex");

    try {
        const response = await fetch(webhook.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-JobFusion-Signature": signature,
                "X-JobFusion-Event": event,
            },
            body,
        });
        const responseBody = await response.text();

        return {
            status: response.ok ? "success" as const : "failed" as const,
            status_code: response.status,
            response_body: responseBody.slice(0, 5000),
        };
    } catch {
        return {
            status: "failed" as const,
            status_code: null,
            response_body: "Webhook request failed",
        };
    }
};

export const createWebhook = async (owner_id: string, input: CreateWebhookInput) => {
    const secret = randomBytes(32).toString("hex");
    const webhook = await Webhook.create({
        owner_id: new mongoose.Types.ObjectId(owner_id),
        url: input.url,
        events: input.events,
        secret_hash: createHash("sha256").update(secret).digest("hex"),
    });

    return {
        success: true as const,
        message: "Webhook created successfully",
        webhook: {
            id: webhook._id.toString(),
            url: webhook.url,
            events: webhook.events as WebhookEvent[],
            is_active: webhook.is_active,
            created_at: webhook.createdAt,
        } satisfies WebhookResponse,
        secret,
    };
};

export const getWebhookList = async (owner_id: string) => {
    const webhooks = await Webhook.find({ owner_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Webhooks fetched successfully",
        webhooks: webhooks.map((webhook): WebhookResponse => ({
            id: webhook._id.toString(),
            url: webhook.url,
            events: webhook.events as WebhookEvent[],
            is_active: webhook.is_active,
            created_at: webhook.createdAt,
        })),
        total: webhooks.length,
    };
};

export const updateWebhook = async (owner_id: string, webhook_id: string | string[] | undefined, input: UpdateWebhookInput) => {
    if (typeof webhook_id !== "string" || !mongoose.isValidObjectId(webhook_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const webhook = await Webhook.findOne({ _id: webhook_id, owner_id });
    if (!webhook) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    if (input.url !== undefined) webhook.url = input.url;
    if (input.events !== undefined) webhook.events = input.events;
    if (input.is_active !== undefined) webhook.is_active = input.is_active;
    await webhook.save();

    return {
        success: true as const,
        message: "Webhook updated successfully",
        webhook: {
            id: webhook._id.toString(),
            url: webhook.url,
            events: webhook.events as WebhookEvent[],
            is_active: webhook.is_active,
            created_at: webhook.createdAt,
        } satisfies WebhookResponse,
    };
};

export const deleteWebhook = async (owner_id: string, webhook_id: string | string[] | undefined) => {
    if (typeof webhook_id !== "string" || !mongoose.isValidObjectId(webhook_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const webhook = await Webhook.findOneAndDelete({ _id: webhook_id, owner_id });
    if (!webhook) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    await WebhookDelivery.deleteMany({ webhook_id: webhook._id });

    return {
        success: true as const,
        message: "Webhook deleted successfully",
    };
};

export const testWebhook = async (owner_id: string, webhook_id: string | string[] | undefined) => {
    if (typeof webhook_id !== "string" || !mongoose.isValidObjectId(webhook_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const webhook = await Webhook.findOne({ _id: webhook_id, owner_id }).select("+secret_hash");
    if (!webhook) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const event = webhook.events[0];
    if (!event) {
        return {
            success: false as const,
            statusCode: 400,
            message: "Webhook has no subscribed events",
        };
    }

    const result = await deliverWebhook(webhook, event, {
        test: true,
        webhook_id: webhook._id.toString(),
    });
    const delivery = await WebhookDelivery.create({
        webhook_id: webhook._id,
        event,
        payload: { test: true },
        status: result.status,
        status_code: result.status_code,
        response_body: result.response_body,
        attempts: 1,
        ...(result.status === "success" ? { delivered_at: new Date() } : {}),
    });

    return {
        success: true as const,
        message: "Webhook test completed",
        delivery: {
            id: delivery._id.toString(),
            event: delivery.event,
            status: delivery.status,
            status_code: delivery.status_code ?? null,
            response_body: delivery.response_body ?? null,
            attempts: delivery.attempts,
            delivered_at: delivery.delivered_at ?? null,
            created_at: delivery.createdAt,
        } satisfies WebhookDeliveryResponse,
    };
};

export const getWebhookDeliveries = async (owner_id: string, webhook_id: string | string[] | undefined) => {
    if (typeof webhook_id !== "string" || !mongoose.isValidObjectId(webhook_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const webhook = await Webhook.findOne({ _id: webhook_id, owner_id });
    if (!webhook) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Webhook not found",
        };
    }

    const deliveries = await WebhookDelivery.find({ webhook_id: webhook._id })
        .sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "Webhook deliveries fetched successfully",
        deliveries: deliveries.map((delivery): WebhookDeliveryResponse => ({
            id: delivery._id.toString(),
            event: delivery.event,
            status: delivery.status,
            status_code: delivery.status_code ?? null,
            response_body: delivery.response_body ?? null,
            attempts: delivery.attempts,
            delivered_at: delivery.delivered_at ?? null,
            created_at: delivery.createdAt,
        })),
        total: deliveries.length,
    };
};
