import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../utils/jwt";
export declare function authorize(...allowedRoles: UserRole[]): (req: Request, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=authorize.d.ts.map