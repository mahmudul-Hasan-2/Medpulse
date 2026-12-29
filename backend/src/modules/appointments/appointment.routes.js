import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { bookAppointmentController, listAppointmentsController, updateAppointmentStatusController, } from "./appointment.controller";
import { createAppointmentSchema, updateAppointmentStatusSchema, } from "./appointment.schema";
const appointmentRouter = Router();
appointmentRouter.use(authenticate);
appointmentRouter.get("/", listAppointmentsController);
appointmentRouter.post("/", authorize("PATIENT", "RECEPTIONIST", "ADMIN"), validate(createAppointmentSchema), bookAppointmentController);
appointmentRouter.patch("/:id/status", authorize("PATIENT", "RECEPTIONIST", "DOCTOR", "ADMIN"), validate(updateAppointmentStatusSchema), updateAppointmentStatusController);
export { appointmentRouter };
//# sourceMappingURL=appointment.routes.js.map