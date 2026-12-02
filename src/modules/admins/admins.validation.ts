import { z } from "zod";

export const createAdminSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address")
        .toLowerCase(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72, "Password cannot exceed 72 characters"),
}).strict();

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
