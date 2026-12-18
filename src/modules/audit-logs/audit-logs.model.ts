import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { AUDIT_ACTIONS, AUDIT_RESOURCE_TYPES } from "../../shared/constants/index.ts";

const auditLogSchema = new Schema(
    {
        actor_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        action: {
            type: String,
            enum: AUDIT_ACTIONS,
            required: true,
        },
        resource_type: {
            type: String,
            enum: AUDIT_RESOURCE_TYPES,
            required: true,
        },
        resource_id: {
            type: Schema.Types.ObjectId,
            required: true,
        },
        ip_address: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        details: {
            type: Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

auditLogSchema.index({ createdAt: -1, _id: -1 });
auditLogSchema.index({ actor_id: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, resource_type: 1, createdAt: -1 });

export type AuditLogDocument = InferSchemaType<typeof auditLogSchema>;

const AuditLog = (mongoose.models.AuditLog as Model<AuditLogDocument> | undefined) ?? mongoose.model<AuditLogDocument>("AuditLog", auditLogSchema);

export default AuditLog;
