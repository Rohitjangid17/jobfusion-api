import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { PERMISSIONS } from "../../shared/constants/index.ts";

const roleSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },
        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        permissions: {
            type: [String],
            enum: PERMISSIONS,
            default: [],
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export type RoleDocument = InferSchemaType<typeof roleSchema>;

const Role = (mongoose.models.Role as Model<RoleDocument> | undefined) ?? mongoose.model<RoleDocument>("Role", roleSchema);

export default Role;
