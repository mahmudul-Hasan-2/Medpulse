import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authRateLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import {
  loginController,
  meController,
  refreshController,
  registerController,
} from "./auth.controller";
import { loginSchema, refreshSchema, registerSchema } from "./auth.schema";

const authRouter = Router();

authRouter.post(
  "/register",
  authRateLimiter,
  validate(registerSchema),
  registerController,
);
authRouter.post(
  "/login",
  authRateLimiter,
  validate(loginSchema),
  loginController,
);
authRouter.post(
  "/refresh",
  authRateLimiter,
  validate(refreshSchema),
  refreshController,
);
authRouter.get("/me", authenticate, meController);

export { authRouter };
