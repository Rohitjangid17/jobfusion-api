import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const savedJobSchema = new Schema(
    {
        candidate_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        job_id: {
            type: Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
    },
    { timestamps: true }
);

savedJobSchema.index({ candidate_id: 1, job_id: 1 }, { unique: true });

export type SavedJobDocument = InferSchemaType<typeof savedJobSchema>;

const SavedJob =
    (mongoose.models.SavedJob as Model<SavedJobDocument> | undefined) ??
    mongoose.model<SavedJobDocument>("SavedJob", savedJobSchema);

export default SavedJob;
