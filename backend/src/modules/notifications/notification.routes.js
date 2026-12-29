import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { listMyNotificationsController, markNotificationReadController, sendNotificationController, } from "./notification.controller";
import { createNotificationSchema } from "./notification.schema";
const notificationRouter = Router();
notificationRouter.use(authenticate);
notificationRouter.get("/me", listMyNotificationsController);
notificationRouter.post("/", authorize("ADMIN", "RECEPTIONIST", "DOCTOR", "LAB_TECH"), validate(createNotificationSchema), sendNotificationController);
notificationRouter.patch("/:id/read", markNotificationReadController);
export { notificationRouter };
//# sourceMappingURL=notification.routes.js.map