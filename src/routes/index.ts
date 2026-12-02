
import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import adminRoutes from "../modules/admins/admins.routes.js";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/admins", adminRoutes);