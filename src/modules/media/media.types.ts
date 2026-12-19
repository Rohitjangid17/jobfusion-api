export interface MediaResponse {
    id: string;
    file_name: string;
    content_type: string;
    size_bytes: number;
    storage_key: string;
    public_url: string | null;
    purpose: "resume" | "profile_image" | "attachment" | "other";
    status: "pending" | "uploaded" | "deleted";
    created_at: Date;
}
