import type { NextFunction, Request, Response } from "express";
import { type JwtTokenPayload } from "../utils/jwt";
declare global {
    namespace Express {
        interface Request {
            user?: JwtTokenPayload;
        }
    }
}
export declare function authenticate(req: Request, _res: Response, next: NextFunction): void;
//# sourceMappingURL=authenticate.d.ts.map