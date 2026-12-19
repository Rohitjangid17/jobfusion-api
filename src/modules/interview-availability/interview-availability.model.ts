import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const interviewAvailabilitySchema = new Schema(
    {
        interviewer_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/,
        },
        start_time: {
            type: String,
            required: true,
            match: /^([01]\d|2[0-3]):[0-5]\d$/,
        },
        end_time: {
            type: String,
            required: true,
            match: /^([01]\d|2[0-3]):[0-5]\d$/,
        },
        timezone: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        duration_minutes: {
            type: Number,
            required: true,
            min: 15,
            max: 240,
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

interviewAvailabilitySchema.index({ interviewer_id: 1, date: 1, start_time: 1 });

export type InterviewAvailabilityDocument = InferSchemaType<typeof interviewAvailabilitySchema>;

const InterviewAvailability = (mongoose.models.InterviewAvailability as Model<InterviewAvailabilityDocument> | undefined) ?? mongoose.model<InterviewAvailabilityDocument>("InterviewAvailability", interviewAvailabilitySchema);

export default InterviewAvailability;
