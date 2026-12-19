import type { NextFunction, Request, Response } from "express";
import { assignRoleToUser, createRole, getPermissionList, getRoleList, getUserPermissions, updateRole } from "./roles-permissions.service.ts";
import type { AssignRoleInput, CreateRoleInput, UpdateRoleInput } from "./roles-permissions.types.ts";

export const getPermissions = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getPermissionList();
        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                permissions: result.permissions,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getRoles = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getRoleList();
        res.status(200).json({
            success: true,
            message: result.message,
            data: { roles: result.roles, total: result.total },
        });
    } catch (error) {
        next(error);
    }
};

export const createNewRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: CreateRoleInput = req.body;
        const result = await createRole(input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({
            success: true,
            message: result.message,
            data: { role: result.role },
        });
    } catch (error) {
        next(error);
    }
};

export const updateExistingRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: UpdateRoleInput = req.body;
        const result = await updateRole(req.params.roleId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { role: result.role },
        });
    } catch (error) {
        next(error);
    }
};

export const assignUserRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: AssignRoleInput = req.body;
        const result = await assignRoleToUser(req.params.userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                user_id: result.user_id,
                role_id: result.role_id,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getUserPermissionList = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getUserPermissions(req.params.userId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: { permissions: result.permissions },
        });
    } catch (error) {
        next(error);
    }
};
