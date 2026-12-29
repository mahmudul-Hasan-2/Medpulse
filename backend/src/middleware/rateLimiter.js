import rateLimit from "express-rate-limit";
import { env } from "../config/env";
export const apiRateLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: "Too many requests, please try again later.",
    },
});
export const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: "Too many authentication attempts, please try again in 15 minutes.",
    },
});
//# sourceMappingURL=rateLimiter.js.map