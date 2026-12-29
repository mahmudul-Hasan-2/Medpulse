import { z } from "zod";
export const upsertDoctorProfileSchema = z.object({
    body: z.object({
        userId: z.string().min(1),
        branchId: z.string().min(1),
        specialtyId: z.string().min(1),
        licenseNumber: z.string().min(3).max(60),
        consultationFee: z.union([z.string(), z.number()]),
        slotMinutes: z.number().int().min(5).max(180).default(20),
        bio: z.string().max(1000).nullable().optional(),
        isAvailable: z.boolean().optional().default(true),
    }),
});
export const updateDoctorAvailabilitySchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        isAvailable: z.boolean().optional(),
        slotMinutes: z.number().int().min(5).max(180).optional(),
        consultationFee: z.union([z.string(), z.number()]).optional(),
    }),
});
export const slotsQuerySchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    query: z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
        startHour: z.coerce.number().int().min(0).max(23).optional().default(9),
        endHour: z.coerce.number().int().min(1).max(24).optional().default(17),
    }),
});
//# sourceMappingURL=doctor.schema.js.map