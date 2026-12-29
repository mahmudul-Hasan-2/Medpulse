import { z } from "zod";
export const registerSchema = z.object({
    body: z.object({
        email: z.string().email("Valid email is required"),
        phone: z.string().min(6).max(25).optional(),
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(128),
        fullName: z.string().min(2, "Full name is required").max(120),
        role: z
            .enum(["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "ADMIN"])
            .optional()
            .default("PATIENT"),
        dateOfBirth: z.string().optional(),
        gender: z.string().optional(),
        bloodGroup: z.string().optional(),
    }),
});
export const loginSchema = z.object({
    body: z.object({
        email: z.string().email("Valid email is required"),
        password: z.string().min(1, "Password is required"),
    }),
});
export const refreshSchema = z.object({
    body: z.object({
        refreshToken: z.string().min(1, "Refresh token is required"),
    }),
});
//# sourceMappingURL=auth.schema.js.map