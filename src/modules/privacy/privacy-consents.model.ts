import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const privacyConsentSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        analytics: {
            type: Boolean,
            default: false,
        },
        marketing: {
            type: Boolean,
            default: false,
        },
        personalization: {
            type: Boolean,
            default: false,
        },
        data_processing: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

privacyConsentSchema.index({ user_id: 1 }, { unique: true });

export type PrivacyConsentDocument = InferSchemaType<typeof privacyConsentSchema>;

const PrivacyConsent = (mongoose.models.PrivacyConsent as Model<PrivacyConsentDocument> | undefined) ?? mongoose.model<PrivacyConsentDocument>("PrivacyConsent", privacyConsentSchema);

export default PrivacyConsent;
