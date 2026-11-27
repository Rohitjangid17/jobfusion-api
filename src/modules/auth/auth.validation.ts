
import { z } from "zod";
import { USER_ROLES } from "../../shared/constants/index.js";

export const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name cannot exceed 100 characters"),
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters"),
    role: z.enum(USER_ROLES, { error: "Please select a valid user role" }).default("candidate"),
});

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
