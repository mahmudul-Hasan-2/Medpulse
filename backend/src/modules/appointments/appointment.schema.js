import { z } from "zod";
export const createAppointmentSchema = z.object({
    body: z.object({
        branchId: z.string().min(1),
        patientId: z.string().min(1).optional(),
        doctorId: z.string().min(1).nullable().optional(),
        serviceId: z.string().min(1),
        slotStart: z.string().datetime(),
        slotEnd: z.string().datetime(),
        notes: z.string().max(1000).nullable().optional(),
    }),
});
export const updateAppointmentStatusSchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        status: z.enum([
            "PENDING",
            "CONFIRMED",
            "CHECKED_IN",
            "IN_CONSULTATION",
            "COMPLETED",
            "CANCELLED",
            "NO_SHOW",
        ]),
        notes: z.string().max(1000).nullable().optional(),
    }),
});
//# sourceMappingURL=appointment.schema.js.map