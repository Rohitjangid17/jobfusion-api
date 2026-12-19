import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const recoveryCodeSchema = new Schema(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        code_hash: {
            type: String,
            required: true,
            select: false,
        },
        used_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

recoveryCodeSchema.index({ user_id: 1, createdAt: -1 });
recoveryCodeSchema.index({ code_hash: 1 }, { unique: true });

export type RecoveryCodeDocument = InferSchemaType<typeof recoveryCodeSchema>;

const RecoveryCode = (mongoose.models.RecoveryCode as Model<RecoveryCodeDocument> | undefined) ?? mongoose.model<RecoveryCodeDocument>("RecoveryCode", recoveryCodeSchema);

export default RecoveryCode;
