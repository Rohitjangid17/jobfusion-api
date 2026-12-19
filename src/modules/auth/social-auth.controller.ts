import type { NextFunction, Request, Response } from "express";
import { sendValidationError } from "../../middleware/validate-request.middleware.ts";
import type { AuthenticatedRequest } from "./auth.types.ts";
import { getOAuthAuthorizeUrl, handleOAuthCallback, linkSocialAccount, unlinkSocialAccount } from "./social-auth.service.ts";
import { oauthCallbackSchema, type SocialLinkInput } from "./social-auth.validation.ts";

const getProvider = (value: string | string[] | undefined): "google" | "github" | null => value === "google" || value === "github" ? value : null;

export const getSocialAuthorizeUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const provider = getProvider(req.params.provider);
        if (!provider) {
            res.status(404).json({ success: false, message: "OAuth provider not found" });
            return;
        }

        const result = await getOAuthAuthorizeUrl(provider);
        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                authorization_url: result.authorization_url,
                state: result.state,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const handleSocialCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const provider = getProvider(req.params.provider);
        if (!provider) {
            res.status(404).json({ success: false, message: "OAuth provider not found" });
            return;
        }

        const query = oauthCallbackSchema.safeParse(req.query);
        if (!query.success) {
            sendValidationError(res, query.error);
            return;
        }

        const result = await handleOAuthCallback(
            provider,
            query.data,
            req.ip ?? req.socket.remoteAddress ?? "unknown",
            req.get("user-agent")?.trim() || "unknown"
        );

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({
            success: true,
            message: result.message,
            data: {
                user: result.user,
                accessToken: result.accessToken,
                refreshToken: result.refreshToken,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const linkSocial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const input: SocialLinkInput = req.body;
        const result = await linkSocialAccount(userId, input);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};

export const unlinkSocial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id: userId } = (req as AuthenticatedRequest).user;
        const result = await unlinkSocialAccount(userId, req.params.provider);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        next(error);
    }
};
