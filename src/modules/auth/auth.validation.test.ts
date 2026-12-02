import { describe, expect, it } from "vitest";
import { registerSchema } from "./auth.validation.ts";

const validRegistration = {
    name: "Candidate User",
    email: "candidate@example.com",
    password: "password123",
};

describe("registerSchema", () => {
    it("accepts valid candidate registration data", () => {
        expect(registerSchema.safeParse(validRegistration).success).toBe(true);
    });

    it("rejects client-selected privileged roles", () => {
        expect(
            registerSchema.safeParse({
                ...validRegistration,
                role: "super-admin",
            }).success
        ).toBe(false);
    });
});
