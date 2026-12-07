
import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.ts";
import adminRoutes from "../modules/admins/admins.routes.ts";
import companyRoutes from "../modules/companies/companies.routes.ts";
import recruiterRoutes from "../modules/recruiters/recruiters.routes.ts";
import jobRoutes from "../modules/jobs/jobs.routes.ts";
import candidateRoutes from "../modules/candidates/candidates.routes.ts";
import applicationRoutes from "../modules/applications/applications.routes.ts";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/admins", adminRoutes);
apiRoutes.use("/companies", companyRoutes);
apiRoutes.use("/recruiters", recruiterRoutes);
apiRoutes.use("/jobs", jobRoutes);
apiRoutes.use("/candidates", candidateRoutes);
apiRoutes.use("/applications", applicationRoutes);