import { z } from "zod";
export const checkInQueueSchema = z.object({
    body: z.object({
        appointmentId: z.string().min(1),
        doctorId: z.string().min(1).nullable().optional(),
        queueDate: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/)
            .optional(),
    }),
});
export const updateQueueStatusSchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        status: z.enum(["WAITING", "CALLED", "IN_SERVICE", "COMPLETED", "SKIPPED"]),
    }),
});
//# sourceMappingURL=queue.schema.js.map