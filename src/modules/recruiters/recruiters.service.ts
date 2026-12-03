import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Company from "../companies/companies.model.ts";
import type { CreateRecruiterInput, RecruiterResponse, UpdateRecruiterInput } from "./recruiters.types.ts";

export const addNewRecruiter = async (input: CreateRecruiterInput) => {
    const company = await Company.findOne({
        _id: input.company_id,
        is_active: true,
    });

    if (!company) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Active company not found",
        };
    }

    const recruiter = await User.create({
        name: input.name,
        email: input.email,
        password: await bcrypt.hash(input.password, 12),
        role: "recruiter",
        company_id: company._id,
    });

    return {
        success: true as const,
        recruiter: {
            id: recruiter._id.toString(),
            name: recruiter.name,
            email: recruiter.email,
            role: "recruiter" as const,
            company_id: recruiter.company_id?.toString() ?? null,
            is_active: recruiter.is_active,
        },
    };
};

export const getRecruiterList = async () => {
    const filter = { role: "recruiter" as const };
    const [recruiters, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1, _id: -1 }),
        User.countDocuments(filter),
    ]);

    return {
        success: true as const,
        recruiters: recruiters.map((recruiter): RecruiterResponse => ({
            id: recruiter._id.toString(),
            name: recruiter.name,
            email: recruiter.email,
            role: "recruiter",
            company_id: recruiter.company_id?.toString() ?? null,
            is_active: recruiter.is_active,
        })),
        total,
    };
};

export const getSingleRecruiterById = async (recruiter_id: string) => {
    if (!mongoose.isValidObjectId(recruiter_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    const recruiter = await User.findOne({
        _id: recruiter_id,
        role: "recruiter",
    });

    if (!recruiter) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    return {
        success: true as const,
        recruiter: {
            id: recruiter._id.toString(),
            name: recruiter.name,
            email: recruiter.email,
            role: "recruiter" as const,
            company_id: recruiter.company_id?.toString() ?? null,
            is_active: recruiter.is_active,
        },
    };
};

export const updateRecruiter = async (recruiter_id: string, input: UpdateRecruiterInput) => {
    if (!mongoose.isValidObjectId(recruiter_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    const recruiter = await User.findOne({ _id: recruiter_id, role: "recruiter" });

    if (!recruiter) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    if (input.company_id !== undefined) {
        const company = await Company.findOne({ _id: input.company_id, is_active: true });

        if (!company) {
            return {
                success: false as const,
                statusCode: 404,
                message: "Active company not found",
            };
        }

        recruiter.company_id = company._id;
    }

    if (input.name !== undefined) {
        recruiter.name = input.name;
    }

    if (input.email !== undefined) {
        recruiter.email = input.email;
    }

    if (input.password !== undefined) {
        recruiter.password = await bcrypt.hash(input.password, 12);
    }

    if (input.is_active !== undefined) {
        recruiter.is_active = input.is_active;
    }

    await recruiter.save();

    return {
        success: true as const,
        recruiter: {
            id: recruiter._id.toString(),
            name: recruiter.name,
            email: recruiter.email,
            role: "recruiter" as const,
            company_id: recruiter.company_id?.toString() ?? null,
            is_active: recruiter.is_active,
        },
    };
};

export const deleteRecruiter = async (recruiter_id: string) => {
    if (!mongoose.isValidObjectId(recruiter_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    const recruiter = await User.findOneAndUpdate({ _id: recruiter_id, role: "recruiter" }, { $set: { is_active: false } }, { new: true, runValidators: true });

    if (!recruiter) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Recruiter not found",
        };
    }

    return {
        success: true as const,
        recruiter: {
            id: recruiter._id.toString(),
            name: recruiter.name,
            email: recruiter.email,
            role: "recruiter" as const,
            company_id: recruiter.company_id?.toString() ?? null,
            is_active: recruiter.is_active,
        },
    };
};
