import { z } from "zod";

export const socialProviderSchema = z.enum(["google", "github"]);

export const socialLinkSchema = z.object({
    provider: socialProviderSchema,
    provider_id: z.string().trim().min(1).max(255),
    email: z.string().trim().email().toLowerCase(),
}).strict();

export const oauthCallbackSchema = z.object({
    code: z.string().trim().min(1),
    state: z.string().trim().min(1),
}).strict();

export type SocialLinkInput = z.infer<typeof socialLinkSchema>;
export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>;
