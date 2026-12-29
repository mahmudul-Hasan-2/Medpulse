import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import {
  getDoctorController,
  getDoctorSlotsController,
  listDoctorsController,
  updateDoctorAvailabilityController,
  upsertDoctorProfileController,
} from "./doctor.controller";
import {
  slotsQuerySchema,
  updateDoctorAvailabilitySchema,
  upsertDoctorProfileSchema,
} from "./doctor.schema";

const doctorRouter = Router();

doctorRouter.get("/", listDoctorsController);
doctorRouter.get("/:id", getDoctorController);
doctorRouter.get(
  "/:id/slots",
  validate(slotsQuerySchema),
  getDoctorSlotsController,
);
doctorRouter.post(
  "/profile",
  authenticate,
  authorize("ADMIN"),
  validate(upsertDoctorProfileSchema),
  upsertDoctorProfileController,
);
doctorRouter.patch(
  "/:id/availability",
  authenticate,
  authorize("ADMIN", "DOCTOR", "RECEPTIONIST"),
  validate(updateDoctorAvailabilitySchema),
  updateDoctorAvailabilityController,
);

export { doctorRouter };
