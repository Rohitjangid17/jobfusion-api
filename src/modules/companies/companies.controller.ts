import type { Request, Response, NextFunction } from "express";
import type { CreateCompanyInput, UpdateCompanyInput } from "./companies.types.ts";
import { addNewCompany, deleteCompany, getSingleCompanyById, getCompanyList, updateCompany } from "./companies.service.ts";

export const createCompany = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const input: CreateCompanyInput = req.body;
        const result = await addNewCompany(input);

        res.status(201).json({
            success: true,
            message: "Company created successfully",
            data: {
                company: result.company,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getCompanies = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const result = await getCompanyList();

        res.status(200).json({
            success: true,
            message: "Companies fetched successfully",
            data: {
                companies: result.companies,
                total: result.total,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getCompanyById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const companyId = req.params.companyId;
        if (!companyId || Array.isArray(companyId)) {
            res.status(404).json({ success: false, message: "Company not found" });
            return;
        }

        const result = await getSingleCompanyById(companyId);

        if (!result.success) {
            res.status(result.statusCode ?? 404).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Company fetched successfully",
            data: {
                company: result.company,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateCompanyById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const companyId = req.params.companyId;
        if (!companyId || Array.isArray(companyId)) {
            res.status(404).json({ success: false, message: "Company not found" });
            return;
        }

        const input: UpdateCompanyInput = req.body;
        const result = await updateCompany(companyId, input);

        if (!result.success) {
            res.status(result.statusCode ?? 404).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Company updated successfully",
            data: {
                company: result.company,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCompanyById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const companyId = req.params.companyId;
        if (!companyId || Array.isArray(companyId)) {
            res.status(404).json({ success: false, message: "Company not found" });
            return;
        }

        const result = await deleteCompany(companyId);

        if (!result.success) {
            res.status(result.statusCode ?? 404).json({
                success: false,
                message: result.message,
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Company deleted successfully",
            data: {
                company: result.company,
            },
        });
    } catch (error) {
        next(error);
    }
};
