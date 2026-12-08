import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ONBOARDING_STATUSES } from "../../shared/constants/index.ts";

const taskSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        completed: {
            type: Boolean,
            default: false,
            required: true,
        },
        completed_at: {
            type: Date,
            default: null,
        },
    },
    { _id: true }
);

const onboardingSchema = new Schema(
    {
        offer_id: {
            type: Schema.Types.ObjectId,
            ref: "Offer",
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
        status: {
            type: String,
            enum: ONBOARDING_STATUSES,
            default: "in_progress",
            required: true,
        },
        tasks: {
            type: [taskSchema],
            default: [],
        },
    },
    { timestamps: true }
);

onboardingSchema.index({ candidate_id: 1, createdAt: -1 });
onboardingSchema.index({ company_id: 1, createdAt: -1 });

export type OnboardingDocument = InferSchemaType<typeof onboardingSchema>;

const Onboarding = (mongoose.models.Onboarding as Model<OnboardingDocument> | undefined) ?? mongoose.model<OnboardingDocument>("Onboarding", onboardingSchema);

export default Onboarding;
