import type { Request, Response, NextFunction } from "express";
import { createAdminUser } from "../auth/auth.service.ts";
import type { CreateAdminInput, UpdateAdminInput } from "./admins.types.ts";
import { deleteAdmin, getSingleAdminById, getAdminList, reactivateAdmin, updateAdmin } from "./admins.service.ts";

export const createAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: CreateAdminInput = req.body;
        const result = await createAdminUser(input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(201).json({
            success: true,
            message: "Admin created successfully",
            data: {
                admin: result.user,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAdmins = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getAdminList();

        res.status(200).json({
            success: true,
            message: "Admins fetched successfully",
            data: {
                admins: result.admins,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAdminById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const adminId = req.params.adminId;
        if (!adminId || Array.isArray(adminId)) {
            res.status(404).json({ success: false, message: "Admin not found" });
            return;
        }

        const result = await getSingleAdminById(adminId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Admin fetched successfully",
            data: {
                admin: result.admin,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateAdminById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const adminId = req.params.adminId;
        if (!adminId || Array.isArray(adminId)) {
            res.status(404).json({ success: false, message: "Admin not found" });
            return;
        }

        const input: UpdateAdminInput = req.body;
        const result = await updateAdmin(adminId, input);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Admin updated successfully",
            data: {
                admin: result.admin,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteAdminById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const adminId = req.params.adminId;
        if (!adminId || Array.isArray(adminId)) {
            res.status(404).json({ success: false, message: "Admin not found" });
            return;
        }

        const result = await deleteAdmin(adminId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Admin deactivated successfully",
            data: {
                admin: result.admin,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const reactivateAdminById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const adminId = req.params.adminId;
        if (!adminId || Array.isArray(adminId)) {
            res.status(404).json({ success: false, message: "Admin not found" });
            return;
        }

        const result = await reactivateAdmin(adminId);

        if (!result.success) {
            res.status(result.statusCode).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Admin reactivated successfully",
            data: { admin: result.admin },
        });
    } catch (error) {
        next(error);
    }
};
