import jwt, {} from "jsonwebtoken";
import { env } from "../config/env";
export function signAccessToken(payload) {
    const options = {};
    if (env.JWT_ACCESS_EXPIRES_IN) {
        options.expiresIn = env.JWT_ACCESS_EXPIRES_IN;
    }
    return jwt.sign({ ...payload, tokenType: "access" }, env.JWT_ACCESS_SECRET, options);
}
export function signRefreshToken(payload) {
    const options = {};
    if (env.JWT_REFRESH_EXPIRES_IN) {
        options.expiresIn = env.JWT_REFRESH_EXPIRES_IN;
    }
    return jwt.sign({ ...payload, tokenType: "refresh" }, env.JWT_REFRESH_SECRET, options);
}
export function verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}
export function verifyRefreshToken(token) {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
}
//# sourceMappingURL=jwt.js.map