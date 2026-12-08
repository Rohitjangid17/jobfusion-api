import { z } from "zod";

export const createOnboardingSchema = z.object({
    offer_id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Please enter a valid offer ID"),
    tasks: z.array(z.object({
        title: z.string().trim().min(2).max(150),
    }).strict()).min(1).max(50)
}).strict();

export const updateOnboardingTaskSchema = z.object({ completed: z.boolean() }).strict();
