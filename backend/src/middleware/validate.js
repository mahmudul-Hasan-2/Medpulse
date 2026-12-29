import { ApiError } from "../utils/apiError";
export function validate(schema) {
    return (req, _res, next) => {
        const result = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        if (!result.success) {
            return next(ApiError.badRequest("Validation failed", result.error.flatten().fieldErrors));
        }
        next();
    };
}
//# sourceMappingURL=validate.js.map