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

export type AssessmentDocument = InferSchemaType<typeof assessmentSchema>;
export type AssessmentSubmissionDocument = InferSchemaType<typeof submissionSchema>;

const Assessment = (mongoose.models.Assessment as Model<AssessmentDocument> | undefined) ?? mongoose.model<AssessmentDocument>("Assessment", assessmentSchema);

export const AssessmentSubmission = (mongoose.models.AssessmentSubmission as Model<AssessmentSubmissionDocument> | undefined) ?? mongoose.model<AssessmentSubmissionDocument>("AssessmentSubmission", submissionSchema);

export default Assessment;
