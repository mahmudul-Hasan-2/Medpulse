import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { createBranchController, getBranchController, listBranchesController, updateBranchController, } from "./branch.controller";
import { createBranchSchema, updateBranchSchema } from "./branch.schema";
const branchRouter = Router();
branchRouter.get("/", listBranchesController);
branchRouter.get("/:id", getBranchController);
branchRouter.post("/", authenticate, authorize("ADMIN"), validate(createBranchSchema), createBranchController);
branchRouter.patch("/:id", authenticate, authorize("ADMIN"), validate(updateBranchSchema), updateBranchController);
export { branchRouter };
//# sourceMappingURL=branch.routes.js.map