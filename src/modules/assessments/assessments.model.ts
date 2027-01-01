import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const questionSchema = new Schema(
    {
        question: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
        },
        options: {
            type: [String],
            required: true,
            validate: {
                validator: (options: string[]) => options.length >= 2,
                message: "A question must have at least two options",
            },
        },
        correct_option: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: true }
);

const assessmentSchema = new Schema(
    {
        job_id: {
            type: Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
        created_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        duration_minutes: {
            type: Number,
            required: true,
            min: 5,
            max: 240,
        },
        pass_score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        questions: {
            type: [questionSchema],
            default: [],
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

assessmentSchema.index({ job_id: 1, createdAt: -1 });

const submissionSchema = new Schema(
    {
        assessment_id: {
            type: Schema.Types.ObjectId,
            ref: "Assessment",
            required: true,
        },
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        answers: {
            type: [Number],
            required: true,
        },
        score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        passed: {
            type: Boolean,
            required: true,
        },
        submitted_at: {
            type: Date,
            required: true,
        },
    },
    { timestamps: true }
);

submissionSchema.index({ assessment_id: 1, candidate_id: 1 }, { unique: true });
submissionSchema.index({ assessment_id: 1, score: -1 });

const invitationSchema = new Schema(
    {
        assessment_id: {
            type: Schema.Types.ObjectId,
            ref: "Assessment",
            required: true,
        },
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        invited_by: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        expires_at: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["invited", "accepted", "cancelled", "expired"],
            default: "invited",
            required: true,
        },
        accepted_at: {
            type: Date,
        },
    },
    { timestamps: true }
);

invitationSchema.index({ assessment_id: 1, candidate_id: 1 }, { unique: true });
invitationSchema.index({ candidate_id: 1, createdAt: -1 });
invitationSchema.index({ expires_at: 1 });

export type AssessmentDocument = InferSchemaType<typeof assessmentSchema>;
export type AssessmentSubmissionDocument = InferSchemaType<typeof submissionSchema>;
export type AssessmentInvitationDocument = InferSchemaType<typeof invitationSchema>;

const Assessment = (mongoose.models.Assessment as Model<AssessmentDocument> | undefined) ?? mongoose.model<AssessmentDocument>("Assessment", assessmentSchema);

export const AssessmentSubmission = (mongoose.models.AssessmentSubmission as Model<AssessmentSubmissionDocument> | undefined) ?? mongoose.model<AssessmentSubmissionDocument>("AssessmentSubmission", submissionSchema);
export const AssessmentInvitation = (mongoose.models.AssessmentInvitation as Model<AssessmentInvitationDocument> | undefined) ?? mongoose.model<AssessmentInvitationDocument>("AssessmentInvitation", invitationSchema);

export default Assessment;
