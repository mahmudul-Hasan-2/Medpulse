import { env } from "../config/env";
import { ApiError } from "../utils/apiError";
export function notFoundHandler(_req, res) {
    res.status(404).json({
        success: false,
        error: "Route not found",
    });
}
export function errorHandler(err, _req, res, _next) {
    if (err instanceof ApiError) {
        res.status(err.statusCode).json({
            success: false,
            error: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
    }
    console.error("Unhandled error:", err);
    res.status(500).json({
        success: false,
        error: env.NODE_ENV === "production"
            ? "Internal server error"
            : err instanceof Error
                ? err.message
                : "Internal server error",
    });
}
//# sourceMappingURL=errorHandler.js.map