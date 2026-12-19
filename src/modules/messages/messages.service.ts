import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Conversation from "./messages.model.ts";
import Message from "./message-items.model.ts";
import MessageBlock from "./message-blocks.model.ts";
import type { ConversationResponse, MessageResponse } from "./messages.types.ts";
import type { CreateMessageInput } from "./messages.validation.ts";

export const createMessage = async (sender_id: string, input: CreateMessageInput) => {
    if (sender_id === input.recipient_id) {
        return {
            success: false as const,
            statusCode: 400,
            message: "You cannot send a message to yourself",
        };
    }

    const isBlocked = await MessageBlock.exists({
        $or: [
            { blocker_id: sender_id, blocked_id: input.recipient_id },
            { blocker_id: input.recipient_id, blocked_id: sender_id },
        ],
    });

    if (isBlocked) {
        return {
            success: false as const,
            statusCode: 403,
            message: "Messages are blocked between these users",
        };
    }

    const recipient = await User.findOne({ _id: input.recipient_id, is_active: true });
    if (!recipient) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recipient not found",
        };
    }

    const participantIds = [sender_id, input.recipient_id].sort();
    let conversation = await Conversation.findOne({
        participant_ids: { $all: participantIds, $size: 2 },
    });

    if (!conversation) {
        conversation = await Conversation.create({
            participant_ids: participantIds.map((id) => new mongoose.Types.ObjectId(id)),
            last_message_at: null,
        });
    }

    const message = await Message.create({
        conversation_id: conversation._id,
        sender_id: new mongoose.Types.ObjectId(sender_id),
        recipient_id: recipient._id,
        content: input.content,
    });

    conversation.last_message_at = message.createdAt;
    await conversation.save();

    return {
        success: true as const,
        message: "Message sent successfully",
        message_data: {
            id: message._id.toString(),
            conversation_id: conversation._id.toString(),
            sender_id: message.sender_id.toString(),
            recipient_id: message.recipient_id.toString(),
            content: message.content,
            read_at: message.read_at ?? null,
            created_at: message.createdAt,
        } satisfies MessageResponse,
    };
};

export const getConversationList = async (user_id: string) => {
    const conversations = await Conversation.find({
        participant_ids: user_id,
    }).sort({ last_message_at: -1, updatedAt: -1, _id: -1 });

    const unreadCounts = await Promise.all(
        conversations.map((conversation) =>
            Message.countDocuments({
                conversation_id: conversation._id,
                recipient_id: user_id,
                read_at: null,
                deleted_at: null,
            })
        )
    );

    return {
        success: true as const,
        message: "Conversations fetched successfully",
        conversations: conversations.map((conversation, index): ConversationResponse => ({
            id: conversation._id.toString(),
            participant_ids: conversation.participant_ids.map((id) => id.toString()),
            last_message_at: conversation.last_message_at ?? null,
            unread_count: unreadCounts[index] ?? 0,
            updated_at: conversation.updatedAt,
        })),
        total: conversations.length,
    };
};

export const getConversationMessages = async (user_id: string, conversation_id: string | string[] | undefined) => {
    if (typeof conversation_id !== "string" || !mongoose.isValidObjectId(conversation_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Conversation not found",
        };
    }

    const conversation = await Conversation.findOne({
        _id: conversation_id,
        participant_ids: user_id,
    });

    if (!conversation) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Conversation not found",
        };
    }

    const messages = await Message.find({
        conversation_id,
        deleted_at: null,
    }).sort({ createdAt: 1, _id: 1 });

    return {
        success: true as const,
        message: "Messages fetched successfully",
        messages: messages.map((message): MessageResponse => ({
            id: message._id.toString(),
            conversation_id: message.conversation_id.toString(),
            sender_id: message.sender_id.toString(),
            recipient_id: message.recipient_id.toString(),
            content: message.content,
            read_at: message.read_at ?? null,
            created_at: message.createdAt,
        })),
        total: messages.length,
    };
};

export const markMessageRead = async (user_id: string, message_id: string | string[] | undefined) => {
    if (typeof message_id !== "string" || !mongoose.isValidObjectId(message_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Message not found",
        };
    }

    const message = await Message.findOne({
        _id: message_id,
        recipient_id: user_id,
        deleted_at: null,
    });

    if (!message) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Message not found",
        };
    }

    if (!message.read_at) {
        message.read_at = new Date();
        await message.save();
    }

    return {
        success: true as const,
        message: "Message marked as read",
    };
};

export const deleteMessage = async (user_id: string, message_id: string | string[] | undefined) => {
    if (typeof message_id !== "string" || !mongoose.isValidObjectId(message_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Message not found",
        };
    }

    const message = await Message.findOneAndUpdate(
        {
            _id: message_id,
            sender_id: user_id,
            deleted_at: null,
        },
        { $set: { deleted_at: new Date() } },
        { new: true, runValidators: true }
    );

    if (!message) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Message not found",
        };
    }

    return {
        success: true as const,
        message: "Message deleted successfully",
    };
};
