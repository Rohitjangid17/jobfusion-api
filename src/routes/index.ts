
import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.ts";
import adminRoutes from "../modules/admins/admins.routes.ts";
import companyRoutes from "../modules/companies/companies.routes.ts";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/admins", adminRoutes);
apiRoutes.use("/companies", companyRoutes);