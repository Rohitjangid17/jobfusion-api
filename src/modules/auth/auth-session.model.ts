import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const authSessionSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        refresh_token_hash: {
            type: String,
            required: true,
            select: false,
        },
        expires_at: {
            type: Date,
            required: true,
        },
        revoked_at: {
            type: Date,
            default: null,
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
        is_trusted: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

authSessionSchema.index({ user_id: 1, createdAt: -1 });
authSessionSchema.index({ refresh_token_hash: 1 }, { unique: true });
authSessionSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export type AuthSessionDocument = InferSchemaType<typeof authSessionSchema>;

const AuthSession = (mongoose.models.AuthSession as Model<AuthSessionDocument> | undefined) ?? mongoose.model<AuthSessionDocument>("AuthSession", authSessionSchema);

export default AuthSession;
