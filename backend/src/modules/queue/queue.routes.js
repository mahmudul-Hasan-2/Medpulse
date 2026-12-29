import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { checkInQueueController, getBranchQueueController, updateQueueStatusController, } from "./queue.controller";
import { checkInQueueSchema, updateQueueStatusSchema } from "./queue.schema";
const queueRouter = Router();
queueRouter.use(authenticate);
queueRouter.get("/branch/:branchId", getBranchQueueController);
queueRouter.post("/check-in", authorize("RECEPTIONIST", "ADMIN"), validate(checkInQueueSchema), checkInQueueController);
queueRouter.patch("/:id/status", authorize("RECEPTIONIST", "DOCTOR", "ADMIN"), validate(updateQueueStatusSchema), updateQueueStatusController);
export { queueRouter };
//# sourceMappingURL=queue.routes.js.map