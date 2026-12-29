import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import {
  approveReportController,
  createSampleController,
  listSamplesController,
  updateSampleStatusController,
  uploadReportController,
} from "./lab.controller";
import {
  approveReportSchema,
  createSampleSchema,
  updateSampleStatusSchema,
  uploadReportSchema,
} from "./lab.schema";

const labRouter = Router();

labRouter.use(authenticate);

labRouter.get(
  "/samples",
  authorize("LAB_TECH", "DOCTOR", "ADMIN"),
  listSamplesController,
);
labRouter.post(
  "/samples",
  authorize("LAB_TECH", "ADMIN"),
  validate(createSampleSchema),
  createSampleController,
);
labRouter.patch(
  "/samples/:id/status",
  authorize("LAB_TECH", "ADMIN"),
  validate(updateSampleStatusSchema),
  updateSampleStatusController,
);
labRouter.post(
  "/reports",
  authorize("LAB_TECH", "DOCTOR", "ADMIN"),
  validate(uploadReportSchema),
  uploadReportController,
);
labRouter.patch(
  "/reports/:id/approve",
  authorize("DOCTOR", "ADMIN"),
  validate(approveReportSchema),
  approveReportController,
);

export { labRouter };
