import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { ReportsActor } from "./reports.types.ts";
import { getHiringPipelineReport } from "./reports.service.ts";

export const getHiringPipeline = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as ReportsActor;
        const result = await getHiringPipelineReport(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: result.message, data: result.report });
    } catch (error) {
        next(error);
    }
};
