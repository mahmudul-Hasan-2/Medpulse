import { ApiError } from "../utils/apiError";
export function authorize(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(ApiError.unauthorized("Authentication required"));
        }
        if (!allowedRoles.includes(req.user.role)) {
            return next(ApiError.forbidden(`Role '${req.user.role}' is not permitted to access this resource`));
        }
        next();
    };
}
//# sourceMappingURL=authorize.js.map