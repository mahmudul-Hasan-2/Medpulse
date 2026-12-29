import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { listPaymentsController, recordPaymentController, } from "./payment.controller";
import { recordPaymentSchema } from "./payment.schema";
const paymentRouter = Router();
paymentRouter.use(authenticate);
paymentRouter.get("/", authorize("RECEPTIONIST", "ADMIN"), listPaymentsController);
paymentRouter.post("/", authorize("RECEPTIONIST", "ADMIN", "PATIENT"), validate(recordPaymentSchema), recordPaymentController);
export { paymentRouter };
//# sourceMappingURL=payment.routes.js.map