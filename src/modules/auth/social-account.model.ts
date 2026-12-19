import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const socialAccountSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        provider: {
            type: String,
            enum: ["google", "github"],
            required: true,
        },
        provider_id: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
    },
    { timestamps: true }
);

socialAccountSchema.index({ provider: 1, provider_id: 1 }, { unique: true });
socialAccountSchema.index({ user_id: 1, provider: 1 }, { unique: true });

export type SocialAccountDocument = InferSchemaType<typeof socialAccountSchema>;

const SocialAccount = (mongoose.models.SocialAccount as Model<SocialAccountDocument> | undefined) ?? mongoose.model<SocialAccountDocument>("SocialAccount", socialAccountSchema);

export default SocialAccount;
