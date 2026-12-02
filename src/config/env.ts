export const validateEnvironment = (): void => {
    const errors: string[] = [];

    if (!process.env.MONGODB_URI?.trim()) {
        errors.push("MONGODB_URI is required");
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        errors.push("JWT_SECRET is required");
    } else if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
        errors.push("JWT_SECRET must be at least 32 bytes");
    }

    const port = Number(process.env.PORT ?? 8080);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        errors.push("PORT must be an integer between 1 and 65535");
    }

    if (errors.length > 0) {
        throw new Error(`Invalid environment configuration: ${errors.join("; ")}`);
    }
};