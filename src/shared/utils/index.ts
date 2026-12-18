import jwt from "jsonwebtoken";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../constants/index.ts";
import type { AccessTokenPayload } from "../../modules/auth/auth.types.ts";

export const generateAccessToken = (payload: AccessTokenPayload): string | null => {
    if (!JWT_SECRET) {
        return null;
    }

    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: (JWT_EXPIRES_IN || "1d") as NonNullable<jwt.SignOptions["expiresIn"]>,
    });
};

export const normalizeIpAddress = (ip?: string): string => {
    const normalizedIp = ip?.trim();

    if (!normalizedIp) {
        return "unknown";
    }

    if (normalizedIp === "::1") {
        return "127.0.0.1";
    }

    return normalizedIp.replace(/^::ffff:/i, "");
};

