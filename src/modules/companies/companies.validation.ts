import { z } from "zod";

export const createCompanySchema = z.object({
    name: z.string().trim().min(2, "Company name must be at least 2 characters").max(150, "Company name cannot exceed 150 characters"),
    email: z.string().trim().email("Please enter a valid email address").max(254).toLowerCase().optional(),
    website: z.string().trim().url("Please enter a valid website URL").max(2048).optional(),
    phone: z.string().trim().min(6, "Phone number must be at least 6 characters").max(30, "Phone number cannot exceed 30 characters").optional(),
    industry: z.string().trim().min(2, "Industry must be at least 2 characters").max(100, "Industry cannot exceed 100 characters").optional(),
    address: z.string().trim().min(2, "Address must be at least 2 characters").max(500, "Address cannot exceed 500 characters").optional(),
}).strict();

export const updateCompanySchema = z.object({
    name: z.string().trim().min(2, "Company name must be at least 2 characters").max(150, "Company name cannot exceed 150 characters").optional(),
    email: z.string().trim().email("Please enter a valid email address").max(254).toLowerCase().optional(),
    website: z.string().trim().url("Please enter a valid website URL").max(2048).optional(),
    phone: z.string().trim().min(6, "Phone number must be at least 6 characters").max(30, "Phone number cannot exceed 30 characters").optional(),
    industry: z.string().trim().min(2, "Industry must be at least 2 characters").max(100, "Industry cannot exceed 100 characters").optional(),
    address: z.string().trim().min(2, "Address must be at least 2 characters").max(500, "Address cannot exceed 500 characters").optional(),
    is_active: z.boolean().optional(),
}).strict().refine((input) => Object.keys(input).length > 0, {
    message: "At least one field must be provided",
});
