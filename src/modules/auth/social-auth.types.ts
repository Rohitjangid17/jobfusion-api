export interface OAuthProviderProfile {
    provider_id: string;
    email: string;
    name: string;
}

export interface SocialAuthResult {
    success: boolean;
    message: string;
    statusCode: number;
    user?: User;
    accessToken?: string;
    refreshToken?: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: "super-admin" | "admin" | "recruiter" | "candidate";
    company_id: string | null;
}