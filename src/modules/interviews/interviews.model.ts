import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { INTERVIEW_RECOMMENDATIONS, INTERVIEW_STATUSES } from "../../shared/constants/index.ts";

const interviewSchema = new Schema(
    {
        application_id: {
            type: Schema.Types.ObjectId,
            ref: "Application",
            required: true,
        },
        interviewer_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        scheduled_at: {
            type: Date,
            required: true,
        },
        duration_minutes: {
            type: Number,
            required: true,
            min: 15,
            max: 240,
        },
        meeting_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        meeting_provider: {
            type: String,
            enum: ["internal", "jitsi", "custom"],
            default: "jitsi",
        },
        meeting_id: {
            type: String,
            trim: true,
            maxlength: 255,
        },
        meeting_status: {
            type: String,
            enum: ["created", "active", "ended", "cancelled"],
        },
        status: {
            type: String,
            enum: INTERVIEW_STATUSES,
            default: "scheduled",
            required: true,
        },
        feedback_rating: {
            type: Number,
            min: 1,
            max: 5,
        },
        feedback_comments: {
            type: String,
            trim: true,
            maxlength: 5000,
        },
        recommendation: {
            type: String,
            enum: INTERVIEW_RECOMMENDATIONS,
        },
        feedback_submitted_at: {
            type: Date,
        },
        interview_notes: {
            type: String,
            trim: true,
            maxlength: 10000,
        },
        rubric: {
            type: [
                {
                    criterion: {
                        type: String,
                        required: true,
                        trim: true,
                        maxlength: 150,
                    },
                    score: {
                        type: Number,
                        required: true,
                        min: 0,
                        max: 10,
                    },
                    max_score: {
                        type: Number,
                        default: 10,
                        min: 1,
                        max: 10,
                    },
                    comments: {
                        type: String,
                        trim: true,
                        maxlength: 2000,
                    },
                },
            ],
            default: [],
        },
        recording_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        recording_transcript: {
            type: String,
            trim: true,
            maxlength: 50000,
        },
        recording_status: {
            type: String,
            enum: ["processing", "ready", "failed", "deleted"],
        },
        recording_duration_seconds: {
            type: Number,
            min: 0,
        },
        recording_uploaded_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    },
    { timestamps: true }
);

interviewSchema.index({ application_id: 1, scheduled_at: 1 });
interviewSchema.index({ interviewer_id: 1, scheduled_at: 1 });

export type InterviewDocument = InferSchemaType<typeof interviewSchema>;

const Interview = (mongoose.models.Interview as Model<InterviewDocument> | undefined) ?? mongoose.model<InterviewDocument>("Interview", interviewSchema);

export default Interview;
