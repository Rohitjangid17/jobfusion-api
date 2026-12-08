import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.ts";
import adminRoutes from "../modules/admins/admins.routes.ts";
import companyRoutes from "../modules/companies/companies.routes.ts";
import recruiterRoutes from "../modules/recruiters/recruiters.routes.ts";
import jobRoutes from "../modules/jobs/jobs.routes.ts";
import candidateRoutes from "../modules/candidates/candidates.routes.ts";
import applicationRoutes from "../modules/applications/applications.routes.ts";
import interviewRoutes from "../modules/interviews/interviews.routes.ts";
import offerRoutes from "../modules/offers/offers.routes.ts";
import onboardingRoutes from "../modules/onboarding/onboarding.routes.ts";
import notificationRoutes from "../modules/notifications/notifications.routes.ts";
import reportRoutes from "../modules/reports/reports.routes.ts";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/admins", adminRoutes);
apiRoutes.use("/companies", companyRoutes);
apiRoutes.use("/recruiters", recruiterRoutes);
apiRoutes.use("/jobs", jobRoutes);
apiRoutes.use("/candidates", candidateRoutes);
apiRoutes.use("/applications", applicationRoutes);
apiRoutes.use("/interviews", interviewRoutes);
apiRoutes.use("/offers", offerRoutes);
apiRoutes.use("/onboarding", onboardingRoutes);
apiRoutes.use("/notifications", notificationRoutes);
apiRoutes.use("/reports", reportRoutes);