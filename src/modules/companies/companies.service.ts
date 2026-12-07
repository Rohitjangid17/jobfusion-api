import mongoose from "mongoose";
import Company from "./companies.model.ts";
import type { CompanyResponse, CreateCompanyInput, UpdateCompanyInput } from "./companies.types.ts";

export const addNewCompany = async (input: CreateCompanyInput) => {
    const companyData = {
        name: input.name,
        ...(input.email === undefined ? {} : { email: input.email }),
        ...(input.website === undefined ? {} : { website: input.website }),
        ...(input.phone === undefined ? {} : { phone: input.phone }),
        ...(input.industry === undefined ? {} : { industry: input.industry }),
        ...(input.address === undefined ? {} : { address: input.address }),
    };
    const company = await Company.create(companyData);

    return {
        success: true,
        company: {
            id: company._id.toString(),
            name: company.name,
            email: company.email ?? null,
            website: company.website ?? null,
            phone: company.phone ?? null,
            industry: company.industry ?? null,
            address: company.address ?? null,
            is_active: company.is_active,
        },
    };
};

export const getCompanyList = async () => {
    const [companies, total] = await Promise.all([
        Company.find().sort({ createdAt: -1, _id: -1 }),
        Company.countDocuments(),
    ]);

    return {
        success: true,
        companies: companies.map((company): CompanyResponse => ({
            id: company._id.toString(),
            name: company.name,
            email: company.email ?? null,
            website: company.website ?? null,
            phone: company.phone ?? null,
            industry: company.industry ?? null,
            address: company.address ?? null,
            is_active: company.is_active,
        })),
        total,
    };
};

export const getSingleCompanyById = async (company_id: string) => {
    if (!mongoose.isValidObjectId(company_id)) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    const company = await Company.findById(company_id);

    if (!company) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    return {
        success: true,
        company: {
            id: company._id.toString(),
            name: company.name,
            email: company.email ?? null,
            website: company.website ?? null,
            phone: company.phone ?? null,
            industry: company.industry ?? null,
            address: company.address ?? null,
            is_active: company.is_active,
        },
    };
};

export const updateCompany = async (company_id: string, input: UpdateCompanyInput) => {
    if (!mongoose.isValidObjectId(company_id)) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    const company = await Company.findById(company_id);

    if (!company) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    if (input.name !== undefined) {
        company.name = input.name;
    }

    if (input.email !== undefined) {
        company.email = input.email;
    }

    if (input.website !== undefined) {
        company.website = input.website;
    }

    if (input.phone !== undefined) {
        company.phone = input.phone;
    }

    if (input.industry !== undefined) {
        company.industry = input.industry;
    }

    if (input.address !== undefined) {
        company.address = input.address;
    }

    if (input.is_active !== undefined) {
        company.is_active = input.is_active;
    }

    await company.save();

    return {
        success: true,
        company: {
            id: company._id.toString(),
            name: company.name,
            email: company.email ?? null,
            website: company.website ?? null,
            phone: company.phone ?? null,
            industry: company.industry ?? null,
            address: company.address ?? null,
            is_active: company.is_active,
        },
    };
};

export const deleteCompany = async (company_id: string) => {
    if (!mongoose.isValidObjectId(company_id)) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    const company = await Company.findByIdAndUpdate(company_id, { $set: { is_active: false } }, { new: true, runValidators: true });

    if (!company) {
        return {
            success: false,
            statusCode: 404,
            message: "Company not found",
        };
    }

    return {
        success: true,
        company: {
            id: company._id.toString(),
            name: company.name,
            email: company.email ?? null,
            website: company.website ?? null,
            phone: company.phone ?? null,
            industry: company.industry ?? null,
            address: company.address ?? null,
            is_active: company.is_active,
        },
    };
};
