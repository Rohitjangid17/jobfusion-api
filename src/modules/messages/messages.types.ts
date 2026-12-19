export interface MessageResponse {
    id: string;
    conversation_id: string;
    sender_id: string;
    recipient_id: string;
    content: string;
    read_at: Date | null;
    created_at: Date;
}

export interface ConversationResponse {
    id: string;
    participant_ids: string[];
    last_message_at: Date | null;
    unread_count: number;
    updated_at: Date;
}
