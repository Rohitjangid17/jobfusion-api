import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { API_KEY_SCOPES } from "../../shared/constants/index.ts";

const apiKeySchema = new Schema(
    {
        owner_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        key_hash: {
            type: String,
            required: true,
            select: false,
        },
        key_prefix: {
            type: String,
            required: true,
            trim: true,
            maxlength: 20,
        },
        scopes: {
            type: [String],
            enum: API_KEY_SCOPES,
            default: [],
        },
        expires_at: {
            type: Date,
        },
        last_used_at: {
            type: Date,
        },
        revoked_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

apiKeySchema.index({ owner_id: 1, createdAt: -1 });
apiKeySchema.index({ key_hash: 1 }, { unique: true });

export type ApiKeyDocument = InferSchemaType<typeof apiKeySchema>;

const ApiKey = (mongoose.models.ApiKey as Model<ApiKeyDocument> | undefined) ?? mongoose.model<ApiKeyDocument>("ApiKey", apiKeySchema);

export default ApiKey;
