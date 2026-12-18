import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import type { AdminResponse, UpdateAdminInput } from "./admins.types.ts";

export const getAdminList = async () => {
    const filter = { role: "admin" as const };
    const [admins, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1, _id: -1 }),
        User.countDocuments(filter),
    ]);

    return {
        success: true as const,
        admins: admins.map((admin): AdminResponse => ({
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "admin",
            is_active: admin.is_active,
        })),
        total,
    };
};

export const getSingleAdminById = async (adminId: string) => {
    if (!mongoose.isValidObjectId(adminId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    const admin = await User.findOne({ _id: adminId, role: "admin" });

    if (!admin) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    return {
        success: true as const,
        admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "admin" as const,
            is_active: admin.is_active,
        },
    };
};

export const updateAdmin = async (adminId: string, input: UpdateAdminInput) => {
    if (!mongoose.isValidObjectId(adminId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    const admin = await User.findOne({ _id: adminId, role: "admin" });

    if (!admin) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    if (input.name !== undefined) {
        admin.name = input.name;
    }

    if (input.email !== undefined) {
        admin.email = input.email;
    }

    if (input.password !== undefined) {
        admin.password = await bcrypt.hash(input.password, 12);
    }

    if (input.is_active !== undefined) {
        admin.is_active = input.is_active;
    }

    await admin.save();

    return {
        success: true as const,
        admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "admin" as const,
            is_active: admin.is_active,
        },
    };
};

export const deleteAdmin = async (adminId: string) => {
    if (!mongoose.isValidObjectId(adminId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    const admin = await User.findOneAndUpdate({ _id: adminId, role: "admin" }, { $set: { is_active: false } }, { new: true, runValidators: true });

    if (!admin) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    return {
        success: true as const,
        admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "admin" as const,
            is_active: admin.is_active,
        },
    };
};

export const reactivateAdmin = async (adminId: string) => {
    if (!mongoose.isValidObjectId(adminId)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    const admin = await User.findOneAndUpdate({ _id: adminId, role: "admin" }, { $set: { is_active: true } }, { new: true, runValidators: true });

    if (!admin) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Admin not found",
        };
    }

    return {
        success: true as const,
        admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "admin" as const,
            is_active: admin.is_active,
        },
    };
};
