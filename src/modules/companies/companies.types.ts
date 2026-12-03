import type { z } from "zod";
import type { createCompanySchema, updateCompanySchema } from "./companies.validation.ts";

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;

export interface CompanyResponse {
    id: string;
    name: string;
    email: string | null;
    website: string | null;
    phone: string | null;
    industry: string | null;
    address: string | null;
    is_active: boolean;
}
