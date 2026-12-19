import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name cannot exceed 100 characters"),
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters"),
}).strict();

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z.string().min(1, "Password is required"),
}).strict();

export const changePasswordSchema = z.object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters"),
}).strict();

export const forgotPasswordSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
}).strict();

export const resetPasswordSchema = z.object({
    reset_token: z.string().length(64, "Please enter a valid reset token"),
    new_password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters"),
}).strict();

export const confirmPasswordSchema = z.object({
    password: z.string().min(1, "Password is required"),
}).strict();

export const refreshTokenSchema = z.object({
    refresh_token: z.string().length(64, "Please enter a valid refresh token"),
}).strict();

export const enableTwoFactorSchema = z.object({
    otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
}).strict();

export const verifyTwoFactorSchema = z.object({
    challenge_token: z.string().length(64, "Please enter a valid challenge token"),
    otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
}).strict();

export const disableTwoFactorSchema = z.object({
    password: z.string().min(1, "Password is required"),
    otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
}).strict();

export const verifyEmailSchema = z.object({
    verification_token: z.string().length(64, "Please enter a valid verification token"),
}).strict();

export const changeEmailSchema = z.object({
    password: z.string().min(1, "Password is required"),
    new_email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
}).strict();

export const verifyEmailChangeSchema = z.object({
    change_token: z.string().length(64, "Please enter a valid email change token"),
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ConfirmPasswordInput = z.infer<typeof confirmPasswordSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type EnableTwoFactorInput = z.infer<typeof enableTwoFactorSchema>;
export type VerifyTwoFactorInput = z.infer<typeof verifyTwoFactorSchema>;
export type DisableTwoFactorInput = z.infer<typeof disableTwoFactorSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ChangeEmailInput = z.infer<typeof changeEmailSchema>;
export type VerifyEmailChangeInput = z.infer<typeof verifyEmailChangeSchema>;
