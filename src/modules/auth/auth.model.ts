
import mongoose, { Schema, type InferSchemaType, type Model, } from "mongoose";
import { USER_ROLES } from "../../shared/constants/index.ts";

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            select: false,
        },
        password_reset_token_hash: {
            type: String,
            default: null,
            select: false,
        },
        password_reset_expires_at: {
            type: Date,
            default: null,
            select: false,
        },
        two_factor_enabled: {
            type: Boolean,
            default: false,
        },
        two_factor_secret: {
            type: String,
            default: null,
            select: false,
        },
        two_factor_challenge_hash: {
            type: String,
            default: null,
            select: false,
        },
        two_factor_challenge_expires_at: {
            type: Date,
            default: null,
            select: false,
        },
        email_verified: {
            type: Boolean,
            default: false,
        },
        email_verification_token_hash: {
            type: String,
            default: null,
            select: false,
        },
        email_verification_expires_at: {
            type: Date,
            default: null,
            select: false,
        },
        pending_email: {
            type: String,
            default: null,
            lowercase: true,
            trim: true,
            select: false,
        },
        email_change_token_hash: {
            type: String,
            default: null,
            select: false,
        },
        email_change_expires_at: {
            type: Date,
            default: null,
            select: false,
        },
        role: {
            type: String,
            required: true,
            enum: USER_ROLES,
            default: "candidate",
        },
        custom_role_id: {
            type: Schema.Types.ObjectId,
            ref: "Role",
            default: null,
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            default: null,
        },
        phone: {
            type: String,
            trim: true,
            maxlength: 30,
        },
        location: {
            type: String,
            trim: true,
            maxlength: 150,
        },
        resume_url: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        skills: {
            type: [String],
            default: [],
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

export type UserDocument = InferSchemaType<typeof userSchema>;

const User = (mongoose.models.User as Model<UserDocument> | undefined) ?? mongoose.model<UserDocument>("User", userSchema);

export default User;
