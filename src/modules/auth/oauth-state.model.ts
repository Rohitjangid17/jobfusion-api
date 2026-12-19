import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const oauthStateSchema = new Schema(
    {
        state: {
            type: String,
            required: true,
            unique: true,
        },
        provider: {
            type: String,
            enum: ["google", "github"],
            required: true,
        },
        expires_at: {
            type: Date,
            required: true,
        },
        used_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

oauthStateSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export type OAuthStateDocument = InferSchemaType<typeof oauthStateSchema>;

const OAuthState = (mongoose.models.OAuthState as Model<OAuthStateDocument> | undefined) ?? mongoose.model<OAuthStateDocument>("OAuthState", oauthStateSchema);

export default OAuthState;
