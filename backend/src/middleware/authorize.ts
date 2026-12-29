import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError";
import type { UserRole } from "../utils/jwt";

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Role '${req.user.role}' is not permitted to access this resource`,
        ),
      );
    }

    next();
  };
}
