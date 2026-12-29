import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { adminDashboardStatsController, patientDashboardController, } from "./dashboard.controller";
import { adminStatsQuerySchema } from "./dashboard.schema";
const dashboardRouter = Router();
dashboardRouter.use(authenticate);
dashboardRouter.get("/patient", authorize("PATIENT", "RECEPTIONIST", "DOCTOR", "ADMIN"), patientDashboardController);
dashboardRouter.get("/admin/stats", authorize("ADMIN"), validate(adminStatsQuerySchema), adminDashboardStatsController);
export { dashboardRouter };
//# sourceMappingURL=dashboard.routes.js.map