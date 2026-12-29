import { ApiError } from "./apiError";
export function getParam(value, name = "id") {
    const resolved = Array.isArray(value) ? value[0] : value;
    if (!resolved) {
        throw ApiError.badRequest(`Missing route parameter '${name}'`);
    }
    return resolved;
}
//# sourceMappingURL=params.js.map