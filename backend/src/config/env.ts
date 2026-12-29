import "dotenv/config";
import { z } from "zod";

const emptyToUndefined = (val: unknown) => {
  if (typeof val === "string" && val.trim() === "") return undefined;
  return val;
};

const envSchema = z.object({
  NODE_ENV: z.preprocess(
    (val) => {
      if (typeof val === "string") {
        const trimmed = val.trim().toLowerCase();
        return trimmed === "" ? undefined : trimmed;
      }
      return val;
    },
    z.enum(["development", "test", "production"]).default("development"),
  ),
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(4000),
  ),
  DATABASE_URL: z.string().trim().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().trim().optional(),
  CLIENT_ORIGIN: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .default(process.env.CLIENT_URL?.trim() || "http://localhost:3000"),
  ),
  JWT_ACCESS_SECRET: z
    .string()
    .trim()
    .min(16, "JWT_ACCESS_SECRET must be at least 16 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .trim()
    .min(16, "JWT_REFRESH_SECRET must be at least 16 characters"),
  JWT_ACCESS_EXPIRES_IN: z.preprocess(
    emptyToUndefined,
    z.string().trim().default("15m"),
  ),
  JWT_REFRESH_EXPIRES_IN: z.preprocess(
    emptyToUndefined,
    z.string().trim().default("7d"),
  ),
  RATE_LIMIT_WINDOW_MS: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
  ),
  RATE_LIMIT_MAX: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(100),
  ),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment variables:",
    parsed.error.flatten().fieldErrors,
  );
  process.exit(1);
}

export const env = parsed.data;
