import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const blockedIpSchema = new Schema(
    {
        ip_address: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            maxlength: 100,
        },
        reason: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        blocked_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        expires_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

blockedIpSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export type BlockedIpDocument = InferSchemaType<typeof blockedIpSchema>;

const BlockedIp = (mongoose.models.BlockedIp as Model<BlockedIpDocument> | undefined) ?? mongoose.model<BlockedIpDocument>("BlockedIp", blockedIpSchema);

export default BlockedIp;
