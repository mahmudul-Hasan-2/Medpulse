import { z } from "zod";
export declare const checkInQueueSchema: z.ZodObject<{
    body: z.ZodObject<{
        appointmentId: z.ZodString;
        doctorId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        queueDate: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const updateQueueStatusSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    body: z.ZodObject<{
        status: z.ZodEnum<{
            COMPLETED: "COMPLETED";
            WAITING: "WAITING";
            CALLED: "CALLED";
            SKIPPED: "SKIPPED";
            IN_SERVICE: "IN_SERVICE";
        }>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=queue.schema.d.ts.map