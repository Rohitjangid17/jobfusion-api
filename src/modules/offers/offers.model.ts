import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { OFFER_STATUSES } from "../../shared/constants/index.ts";

const offerSchema = new Schema(
    {
        application_id: {
            type: Schema.Types.ObjectId,
            ref: "Application",
            required: true,
            unique: true,
        },
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        created_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        salary: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            required: true,
            uppercase: true,
            default: "USD",
            match: /^[A-Z]{3}$/,
        },
        expires_at: {
            type: Date,
        },
        message: {
            type: String,
            trim: true,
            maxlength: 5000,
        },
        status: {
            type: String,
            enum: OFFER_STATUSES,
            default: "sent",
            required: true,
        },
        responded_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

offerSchema.index({ candidate_id: 1, createdAt: -1 });
offerSchema.index({ company_id: 1, createdAt: -1 });

export type OfferDocument = InferSchemaType<typeof offerSchema>;

const Offer = (mongoose.models.Offer as Model<OfferDocument> | undefined) ?? mongoose.model<OfferDocument>("Offer", offerSchema);

export default Offer;
