import mongoose from "mongoose";
import User from "../auth/auth.model.ts";
import Role from "./roles-permissions.model.ts";
import { BASE_ROLE_PERMISSIONS } from "./roles-permissions.constants.ts";
import type { AssignRoleInput, CreateRoleInput, Permission, RoleResponse, UpdateRoleInput, UserPermissionResponse } from "./roles-permissions.types.ts";
import { PERMISSIONS } from "../../shared/constants/index.ts";

export const getPermissionList = async () => {
    return {
        success: true as const,
        message: "Permissions fetched successfully",
        permissions: [...PERMISSIONS],
        total: PERMISSIONS.length,
    };
};

export const getRoleList = async () => {
    const roles = await Role.find().sort({ name: 1 });

    return {
        success: true as const,
        message: "Roles fetched successfully",
        roles: roles.map((role): RoleResponse => ({
            id: role._id.toString(),
            name: role.name,
            description: role.description ?? null,
            permissions: role.permissions as Permission[],
            is_active: role.is_active,
        })),
        total: roles.length,
    };
};

export const createRole = async (input: CreateRoleInput) => {
    if (await Role.exists({ name: input.name })) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Role name already exists",
        };
    }

    const role = await Role.create({
        name: input.name,
        ...(input.description === undefined ? {} : { description: input.description }),
        permissions: input.permissions,
    });

    return {
        success: true as const,
        message: "Role created successfully",
        role: {
            id: role._id.toString(),
            name: role.name,
            description: role.description ?? null,
            permissions: role.permissions as Permission[],
            is_active: role.is_active,
        } satisfies RoleResponse,
    };
};

export const updateRole = async (role_id: string | string[] | undefined, input: UpdateRoleInput) => {
    if (typeof role_id !== "string" || !mongoose.isValidObjectId(role_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Role not found",
        };
    }

    const role = await Role.findById(role_id);
    if (!role) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Role not found",
        };
    }

    if (input.name !== undefined) role.name = input.name;
    if (input.description !== undefined) role.description = input.description;
    if (input.permissions !== undefined) role.permissions = input.permissions;
    if (input.is_active !== undefined) role.is_active = input.is_active;
    await role.save();

    return {
        success: true as const,
        message: "Role updated successfully",
        role: {
            id: role._id.toString(),
            name: role.name,
            description: role.description ?? null,
            permissions: role.permissions as Permission[],
            is_active: role.is_active,
        } satisfies RoleResponse,
    };
};

export const assignRoleToUser = async (user_id: string | string[] | undefined, input: AssignRoleInput) => {
    if (typeof user_id !== "string" || !mongoose.isValidObjectId(user_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    const role = await Role.findOne({ _id: input.role_id, is_active: true });
    if (!role) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Active role not found",
        };
    }

    const user = await User.findByIdAndUpdate(
        user_id,
        { $set: { custom_role_id: role._id } },
        { new: true, runValidators: true }
    );

    if (!user) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    return {
        success: true as const,
        message: "Role assigned successfully",
        user_id: user._id.toString(),
        role_id: role._id.toString(),
    };
};

export const getUserPermissions = async (user_id: string | string[] | undefined) => {
    if (typeof user_id !== "string" || !mongoose.isValidObjectId(user_id)) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    const user = await User.findById(user_id).select("role custom_role_id");
    if (!user) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found",
        };
    }

    const customRole = user.custom_role_id ? await Role.findOne({ _id: user.custom_role_id, is_active: true }) : null;
    const basePermissions = BASE_ROLE_PERMISSIONS[user.role];
    const customPermissions = customRole ? (customRole.permissions as Permission[]) : [];
    const permissions = [...new Set([...basePermissions, ...customPermissions])];

    const result: UserPermissionResponse = {
        user_id: user._id.toString(),
        base_role: user.role,
        custom_role: customRole ? {
            id: customRole._id.toString(),
            name: customRole.name,
            description: customRole.description ?? null,
            permissions: customRole.permissions as Permission[],
            is_active: customRole.is_active,
        } : null,
        permissions,
    };

    return {
        success: true as const,
        message: "User permissions fetched successfully",
        permissions: result,
    };
};
