import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const messageSchema = new Schema(
    {
        conversation_id: {
            type: Schema.Types.ObjectId,
            ref: "Conversation",
            required: true,
        },
        sender_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        recipient_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 5000,
        },
        read_at: {
            type: Date,
            default: null,
        },
        deleted_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

messageSchema.index({ conversation_id: 1, createdAt: -1 });
messageSchema.index({ recipient_id: 1, read_at: 1, createdAt: -1 });

export type MessageDocument = InferSchemaType<typeof messageSchema>;

const Message = (mongoose.models.Message as Model<MessageDocument> | undefined) ?? mongoose.model<MessageDocument>("Message", messageSchema);

export default Message;
