import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const mediaSchema = new Schema(
    {
        owner_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        file_name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 255,
        },
        content_type: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        size_bytes: {
            type: Number,
            required: true,
            min: 0,
        },
        storage_key: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2048,
        },
        public_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        purpose: {
            type: String,
            enum: ["resume", "profile_image", "attachment", "other"],
            default: "other",
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "uploaded", "deleted"],
            default: "pending",
            required: true,
        },
    },
    { timestamps: true }
);

mediaSchema.index({ owner_id: 1, createdAt: -1 });
mediaSchema.index({ storage_key: 1 }, { unique: true });

export type MediaDocument = InferSchemaType<typeof mediaSchema>;

const Media = (mongoose.models.Media as Model<MediaDocument> | undefined) ?? mongoose.model<MediaDocument>("Media", mediaSchema);

export default Media;
