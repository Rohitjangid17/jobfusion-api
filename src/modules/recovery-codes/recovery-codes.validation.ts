import { z } from "zod";

export const useRecoveryCodeSchema = z.object({
    challenge_token: z.string().length(64, "Please enter a valid challenge token"),
    recovery_code: z.string().trim().regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Please enter a valid recovery code"),
}).strict();

export type UseRecoveryCodeInput = z.infer<typeof useRecoveryCodeSchema>;
