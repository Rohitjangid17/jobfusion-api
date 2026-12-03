import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const companySchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            maxlength: 254,
        },
        website: {
            type: String,
            trim: true,
            maxlength: 2048,
        },
        phone: {
            type: String,
            trim: true,
            maxlength: 30,
        },
        industry: {
            type: String,
            trim: true,
            maxlength: 100,
        },
        address: {
            type: String,
            trim: true,
            maxlength: 500,
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export type CompanyDocument = InferSchemaType<typeof companySchema>;
const Company = (mongoose.models.Company as Model<CompanyDocument> | undefined) ?? mongoose.model<CompanyDocument>("Company", companySchema);

export default Company;
