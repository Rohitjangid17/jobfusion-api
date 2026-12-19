import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const conversationSchema = new Schema(
    {
        participant_ids: {
            type: [Schema.Types.ObjectId],
            ref: "User",
            required: true,
            validate: {
                validator: (value: mongoose.Types.ObjectId[]) => value.length === 2,
                message: "A conversation must have exactly two participants",
            },
        },
        last_message_at: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

conversationSchema.index({ participant_ids: 1, updatedAt: -1 });

export type ConversationDocument = InferSchemaType<typeof conversationSchema>;

const Conversation = (mongoose.models.Conversation as Model<ConversationDocument> | undefined) ?? mongoose.model<ConversationDocument>("Conversation", conversationSchema);

export default Conversation;
