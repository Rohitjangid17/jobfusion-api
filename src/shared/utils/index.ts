import jwt from "jsonwebtoken";
import { createHmac, randomBytes } from "crypto";
import { BASE_32_ALPHABET, JWT_EXPIRES_IN, JWT_SECRET } from "../constants/index.ts";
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

const encodeBase32 = (buffer: Buffer): string => {
    let bits = "";
    let output = "";

    for (const byte of buffer) {
        bits += byte.toString(2).padStart(8, "0");
    }

    for (let index = 0; index + 5 <= bits.length; index += 5) {
        output += BASE_32_ALPHABET[Number.parseInt(bits.slice(index, index + 5), 2)];
    }

    return output;
};

const decodeBase32 = (secret: string): Buffer => {
    const normalized = secret.toUpperCase().replace(/=+$/, "");
    let bits = "";

    for (const character of normalized) {
        const value = BASE_32_ALPHABET.indexOf(character);
        if (value < 0) {
            throw new Error("Invalid TOTP secret");
        }
        bits += value.toString(2).padStart(5, "0");
    }

    const bytes: number[] = [];
    for (let index = 0; index + 8 <= bits.length; index += 8) {
        bytes.push(Number.parseInt(bits.slice(index, index + 8), 2));
    }

    return Buffer.from(bytes);
};

export const generateTotpSecret = (): string => encodeBase32(randomBytes(20));

export const generateTotpUri = (secret: string, email: string): string => {
    const label = encodeURIComponent(`JobFusion:${email}`);
    const issuer = encodeURIComponent("JobFusion");
    return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
};

export const verifyTotp = (secret: string, otp: string, now: number = Date.now()): boolean => {
    const secretBuffer = decodeBase32(secret);
    const timeStep = 30;
    const counter = Math.floor(now / 1000 / timeStep);

    for (let offset = -1; offset <= 1; offset += 1) {
        const buffer = Buffer.alloc(8);
        buffer.writeBigUInt64BE(BigInt(counter + offset));
        const digest = createHmac("sha1", secretBuffer).update(buffer).digest();
        const lastByte = digest[digest.length - 1];
        if (lastByte === undefined) {
            return false;
        }

        const offsetByte = lastByte & 0x0f;
        const byte0 = digest[offsetByte];
        const byte1 = digest[offsetByte + 1];
        const byte2 = digest[offsetByte + 2];
        const byte3 = digest[offsetByte + 3];

        if (byte0 === undefined || byte1 === undefined || byte2 === undefined || byte3 === undefined) {
            return false;
        }

        const code = ((((byte0 & 0x7f) << 24) | ((byte1 & 0xff) << 16) | ((byte2 & 0xff) << 8) | (byte3 & 0xff)) >>> 0) % 1000000;

        if (code.toString().padStart(6, "0") === otp) {
            return true;
        }
    }

    return false;
};

export const formatIcsDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
};

export const escapeIcsText = (value: string): string => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");