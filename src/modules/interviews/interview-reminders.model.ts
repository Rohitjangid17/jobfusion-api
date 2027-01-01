import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const interviewReminderSchema = new Schema(
    {
        interview_id: {
            type: Schema.Types.ObjectId,
            ref: "Interview",
            required: true,
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        minutes_before: {
            type: Number,
            enum: [15, 30, 60, 1440],
            default: 60,
            required: true,
        },
        sent_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

interviewReminderSchema.index({ interview_id: 1, user_id: 1 }, { unique: true });
interviewReminderSchema.index({ sent_at: 1, createdAt: -1 });

export type InterviewReminderDocument = InferSchemaType<typeof interviewReminderSchema>;

const InterviewReminder = (mongoose.models.InterviewReminder as Model<InterviewReminderDocument> | undefined) ?? mongoose.model<InterviewReminderDocument>("InterviewReminder", interviewReminderSchema);

export default InterviewReminder;
