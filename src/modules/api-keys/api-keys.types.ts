import type { API_KEY_SCOPES } from "../../shared/constants/index.ts";

export interface ApiKeyResponse {
    id: string;
    name: string;
    key_prefix: string;
    scopes: ApiKeyScope[];
    expires_at: Date | null;
    last_used_at: Date | null;
    revoked_at: Date | null;
    created_at: Date;
}

export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];