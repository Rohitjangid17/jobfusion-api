import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const messageBlockSchema = new Schema(
    {
        blocker_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        blocked_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

messageBlockSchema.index({ blocker_id: 1, blocked_id: 1 }, { unique: true });

export type MessageBlockDocument = InferSchemaType<typeof messageBlockSchema>;

const MessageBlock = (mongoose.models.MessageBlock as Model<MessageBlockDocument> | undefined) ?? mongoose.model<MessageBlockDocument>("MessageBlock", messageBlockSchema);

export default MessageBlock;
