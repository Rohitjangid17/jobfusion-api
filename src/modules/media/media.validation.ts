import { z } from "zod";

const allowedContentTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
] as const;

export const uploadMediaSchema = z.object({
    purpose: z.enum(["resume", "profile_image", "attachment", "other"]).default("other"),
}).strict();

export const presignMediaSchema = z.object({
    file_name: z.string().trim().min(1).max(255),
    content_type: z.enum(allowedContentTypes),
    size_bytes: z.number().int().min(1).max(10 * 1024 * 1024),
    purpose: z.enum(["resume", "profile_image", "attachment", "other"]).default("other"),
}).strict();

export type UploadMediaInput = z.infer<typeof uploadMediaSchema>;
export type PresignMediaInput = z.infer<typeof presignMediaSchema>;
