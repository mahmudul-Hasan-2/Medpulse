import { ApiError } from "./apiError";

export function getParam(
  value: string | string[] | undefined,
  name = "id",
): string {
  const resolved = Array.isArray(value) ? value[0] : value;
  if (!resolved) {
    throw ApiError.badRequest(`Missing route parameter '${name}'`);
  }
  return resolved;
}
