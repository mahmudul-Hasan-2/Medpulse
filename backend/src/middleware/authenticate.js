import { ApiError } from "../utils/apiError";
import { verifyAccessToken } from "../utils/jwt";
export function authenticate(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(ApiError.unauthorized("Missing or malformed Bearer token"));
    }
    const token = authHeader.slice(7).trim();
    if (!token) {
        return next(ApiError.unauthorized("Bearer token is empty"));
    }
    try {
        req.user = verifyAccessToken(token);
        next();
    }
    catch (err) {
        next(err);
    }
}
//# sourceMappingURL=authenticate.js.map