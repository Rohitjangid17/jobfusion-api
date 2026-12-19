import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import ApiKey from "./api-keys.model.ts";
import type { ApiKeyResponse, ApiKeyScope } from "./api-keys.types.ts";
import type { CreateApiKeyInput, UpdateApiKeyInput } from "./api-keys.validation.ts";

const createPlainApiKey = (): string => `jf_${randomBytes(32).toString("hex")}`;

export const createApiKey = async (owner_id: string, input: CreateApiKeyInput) => {
    const plainKey = createPlainApiKey();
    const keyHash = createHash("sha256").update(plainKey).digest("hex");
    const apiKey = await ApiKey.create({
        owner_id: new mongoose.Types.ObjectId(owner_id),
        name: input.name,
        key_hash: keyHash,
        key_prefix: plainKey.slice(0, 12),
        scopes: input.scopes,
        ...(input.expires_at === undefined ? {} : { expires_at: new Date(input.expires_at) }),
    });

    return {
        success: true as const,
        message: "API key created successfully",
        api_key: {
            id: apiKey._id.toString(),
            name: apiKey.name,
            key_prefix: apiKey.key_prefix,
            scopes: apiKey.scopes as ApiKeyScope[],
            expires_at: apiKey.expires_at ?? null,
            last_used_at: apiKey.last_used_at ?? null,
            revoked_at: apiKey.revoked_at ?? null,
            created_at: apiKey.createdAt,
        } satisfies ApiKeyResponse,
        secret: plainKey,
    };
};

export const getApiKeyList = async (owner_id: string) => {
    const apiKeys = await ApiKey.find({ owner_id }).sort({ createdAt: -1, _id: -1 });

    return {
        success: true as const,
        message: "API keys fetched successfully",
        api_keys: apiKeys.map((apiKey): ApiKeyResponse => ({
            id: apiKey._id.toString(),
            name: apiKey.name,
            key_prefix: apiKey.key_prefix,
            scopes: apiKey.scopes as ApiKeyScope[],
            expires_at: apiKey.expires_at ?? null,
            last_used_at: apiKey.last_used_at ?? null,
            revoked_at: apiKey.revoked_at ?? null,
            created_at: apiKey.createdAt,
        })),
        total: apiKeys.length,
    };
};

export const updateApiKey = async (owner_id: string, key_id: string | string[] | undefined, input: UpdateApiKeyInput) => {
    if (typeof key_id !== "string" || !mongoose.isValidObjectId(key_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    const apiKey = await ApiKey.findOne({ _id: key_id, owner_id });
    if (!apiKey) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    if (input.name !== undefined) apiKey.name = input.name;
    if (input.scopes !== undefined) apiKey.scopes = input.scopes;
    if (input.expires_at !== undefined) {
        apiKey.expires_at = input.expires_at === null ? null : new Date(input.expires_at);
    }
    if (input.revoked_at !== undefined) {
        apiKey.revoked_at = input.revoked_at ? new Date() : null;
    }
    await apiKey.save();

    return {
        success: true as const,
        message: "API key updated successfully",
        api_key: {
            id: apiKey._id.toString(),
            name: apiKey.name,
            key_prefix: apiKey.key_prefix,
            scopes: apiKey.scopes as ApiKeyScope[],
            expires_at: apiKey.expires_at ?? null,
            last_used_at: apiKey.last_used_at ?? null,
            revoked_at: apiKey.revoked_at ?? null,
            created_at: apiKey.createdAt,
        } satisfies ApiKeyResponse,
    };
};

export const revokeApiKey = async (owner_id: string, key_id: string | string[] | undefined) => {
    if (typeof key_id !== "string" || !mongoose.isValidObjectId(key_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    const apiKey = await ApiKey.findOneAndUpdate(
        { _id: key_id, owner_id, revoked_at: null },
        { $set: { revoked_at: new Date() } },
        { new: true, runValidators: true }
    );

    if (!apiKey) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    return {
        success: true as const,
        message: "API key revoked successfully",
    };
};

export const rotateApiKey = async (owner_id: string, key_id: string | string[] | undefined) => {
    if (typeof key_id !== "string" || !mongoose.isValidObjectId(key_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    const apiKey = await ApiKey.findOne({ _id: key_id, owner_id, revoked_at: null });
    if (!apiKey) {
        return {
            success: false as const,
            statusCode: 404,
            message: "API key not found",
        };
    }

    const plainKey = createPlainApiKey();
    apiKey.key_hash = createHash("sha256").update(plainKey).digest("hex");
    apiKey.key_prefix = plainKey.slice(0, 12);
    await apiKey.save();

    return {
        success: true as const,
        message: "API key rotated successfully",
        api_key: {
            id: apiKey._id.toString(),
            name: apiKey.name,
            key_prefix: apiKey.key_prefix,
            scopes: apiKey.scopes as ApiKeyScope[],
            expires_at: apiKey.expires_at ?? null,
            last_used_at: apiKey.last_used_at ?? null,
            revoked_at: apiKey.revoked_at ?? null,
            created_at: apiKey.createdAt,
        } satisfies ApiKeyResponse,
        secret: plainKey,
    };
};
