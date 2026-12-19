import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import User from "./auth.model.ts";
import AuthSession from "./auth-session.model.ts";
import type { UserRole } from "./auth.types.ts";
import { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_REDIRECT_URI, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, REFRESH_TOKEN_EXPIRES_IN_DAYS } from "../../shared/constants/index.ts";
import { generateAccessToken, normalizeIpAddress } from "../../shared/utils/index.ts";
import OAuthState from "./oauth-state.model.ts";
import SocialAccount from "./social-account.model.ts";
import type { OAuthCallbackInput, SocialLinkInput } from "./social-auth.validation.ts";
import type { OAuthProviderProfile, SocialAuthResult } from "./social-auth.types.ts";

type OAuthProvider = "google" | "github";

const providerConfig = {
    google: {
        clientId: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        redirectUri: GOOGLE_REDIRECT_URI,
    },
    github: {
        clientId: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        redirectUri: GITHUB_REDIRECT_URI,
    },
};

const createOAuthState = async (provider: OAuthProvider): Promise<string> => {
    const state = randomBytes(32).toString("hex");
    await OAuthState.create({
        state,
        provider,
        expires_at: new Date(Date.now() + 10 * 60 * 1000),
        used_at: null,
    });
    return state;
};

export const getOAuthAuthorizeUrl = async (provider: OAuthProvider) => {
    const config = providerConfig[provider];

    if (!config.clientId || !config.redirectUri) {
        return {
            success: false as const,
            statusCode: 500,
            message: `${provider} OAuth is not configured`,
        };
    }

    const state = await createOAuthState(provider);

    if (provider === "google") {
        const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        url.searchParams.set("client_id", config.clientId);
        url.searchParams.set("redirect_uri", config.redirectUri);
        url.searchParams.set("response_type", "code");
        url.searchParams.set("scope", "openid email profile");
        url.searchParams.set("state", state);
        url.searchParams.set("access_type", "online");
        return {
            success: true as const,
            message: "OAuth authorization URL generated successfully",
            authorization_url: url.toString(),
            state,
        };
    }

    const url = new URL("https://github.com/login/oauth/authorize");
    url.searchParams.set("client_id", config.clientId);
    url.searchParams.set("redirect_uri", config.redirectUri);
    url.searchParams.set("scope", "read:user user:email");
    url.searchParams.set("state", state);
    return {
        success: true as const,
        message: "OAuth authorization URL generated successfully",
        authorization_url: url.toString(),
        state,
    };
};

const exchangeGoogleCode = async (code: string): Promise<OAuthProviderProfile | null> => {
    const config = providerConfig.google;
    if (!config.clientId || !config.clientSecret || !config.redirectUri) {
        return null;
    }

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            code,
            client_id: config.clientId,
            client_secret: config.clientSecret,
            redirect_uri: config.redirectUri,
            grant_type: "authorization_code",
        }),
    });

    if (!tokenResponse.ok) {
        return null;
    }

    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenData.access_token) {
        return null;
    }

    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileResponse.ok) {
        return null;
    }

    const profile = await profileResponse.json() as {
        id?: string;
        email?: string;
        name?: string;
        verified_email?: boolean;
    };
    if (!profile.id || !profile.email || profile.verified_email !== true) {
        return null;
    }

    return {
        provider_id: profile.id,
        email: profile.email.toLowerCase(),
        name: profile.name?.trim() || profile.email.split("@")[0] || "Social User",
    };
};

const exchangeGitHubCode = async (code: string): Promise<OAuthProviderProfile | null> => {
    const config = providerConfig.github;
    if (!config.clientId || !config.clientSecret || !config.redirectUri) {
        return null;
    }

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            code,
            client_id: config.clientId,
            client_secret: config.clientSecret,
            redirect_uri: config.redirectUri,
        }),
    });

    if (!tokenResponse.ok) {
        return null;
    }

    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenData.access_token) {
        return null;
    }

    const headers = {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": "JobFusion-API",
    };
    const profileResponse = await fetch("https://api.github.com/user", { headers });
    if (!profileResponse.ok) {
        return null;
    }

    const profile = await profileResponse.json() as {
        id?: number;
        email?: string | null;
        name?: string | null;
        login?: string;
    };
    let email = profile.email?.toLowerCase();

    if (!email) {
        const emailResponse = await fetch("https://api.github.com/user/emails", { headers });
        if (!emailResponse.ok) {
            return null;
        }
        const emails = await emailResponse.json() as Array<{ email?: string; primary?: boolean; verified?: boolean }>;
        email = emails.find((item) => item.primary && item.verified)?.email?.toLowerCase();
    }

    if (!profile.id || !email) {
        return null;
    }

    return {
        provider_id: profile.id.toString(),
        email,
        name: profile.name?.trim() || profile.login || "Social User",
    };
};

const createSocialSession = async (
    user: {
        _id: mongoose.Types.ObjectId;
        name: string;
        email: string;
        role: UserRole;
        company_id?: mongoose.Types.ObjectId | null;
    },
    ip_address: string,
    user_agent: string
) => {
    const accessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role,
        company_id: user.company_id?.toString() ?? null,
    });
    if (!accessToken) {
        return null;
    }

    const refreshToken = randomBytes(32).toString("hex");
    await AuthSession.create({
        user_id: user._id,
        refresh_token_hash: createHash("sha256").update(refreshToken).digest("hex"),
        expires_at: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000),
        revoked_at: null,
        ip_address: normalizeIpAddress(ip_address),
        user_agent,
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            company_id: user.company_id?.toString() ?? null,
        },
    };
};

export const handleOAuthCallback = async (provider: OAuthProvider, input: OAuthCallbackInput, ip_address: string, user_agent: string): Promise<SocialAuthResult> => {
    const state = await OAuthState.findOneAndUpdate(
        {
            state: input.state,
            provider,
            used_at: null,
            expires_at: { $gt: new Date() },
        },
        { $set: { used_at: new Date() } },
        { new: true }
    );

    if (!state) {
        return {
            success: false,
            statusCode: 400,
            message: "OAuth state is invalid or expired",
        };
    }

    const profile = provider === "google" ? await exchangeGoogleCode(input.code) : await exchangeGitHubCode(input.code);

    if (!profile) {
        return {
            success: false,
            statusCode: 400,
            message: "OAuth code could not be exchanged",
        };
    }

    let socialAccount = await SocialAccount.findOne({
        provider,
        provider_id: profile.provider_id,
    });

    if (!socialAccount) {
        let user = await User.findOne({ email: profile.email });

        if (!user) {
            user = await User.create({
                name: profile.name,
                email: profile.email,
                password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
                role: "candidate",
                email_verified: true,
            });
        }

        socialAccount = await SocialAccount.create({
            user_id: user._id,
            provider,
            provider_id: profile.provider_id,
            email: profile.email,
        });
    }

    const user = await User.findById(socialAccount.user_id);
    if (!user || !user.is_active) {
        return {
            success: false,
            statusCode: 401,
            message: "Social account user is inactive",
        };
    }

    const session = await createSocialSession(user, ip_address, user_agent);
    if (!session) {
        return {
            success: false,
            statusCode: 500,
            message: "JWT_SECRET is not configured",
        };
    }

    return {
        success: true,
        statusCode: 200,
        message: "Social login successful",
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
    };
};

export const linkSocialAccount = async (user_id: string, input: SocialLinkInput) => {
    const user = await User.findById(user_id);
    if (!user || !user.is_active) {
        return {
            success: false as const,
            statusCode: 404,
            message: "User not found or inactive",
        };
    }

    const existing = await SocialAccount.findOne({
        provider: input.provider,
        provider_id: input.provider_id,
    });
    if (existing) {
        return {
            success: false as const,
            statusCode: 409,
            message: "Social account is already linked",
        };
    }

    await SocialAccount.create({
        user_id: user._id,
        provider: input.provider,
        provider_id: input.provider_id,
        email: input.email,
    });

    return {
        success: true as const,
        message: "Social account linked successfully",
    };
};

export const unlinkSocialAccount = async (user_id: string, provider: string | string[] | undefined) => {
    if (provider !== "google" && provider !== "github") {
        return {
            success: false as const,
            statusCode: 404,
            message: "Social provider not found",
        };
    }

    const socialAccount = await SocialAccount.findOneAndDelete({
        user_id,
        provider,
    });

    if (!socialAccount) {
        return {
            success: false as const,
            statusCode: 404,
            message: "Social account not found",
        };
    }

    return {
        success: true as const,
        message: "Social account unlinked successfully",
    };
};
