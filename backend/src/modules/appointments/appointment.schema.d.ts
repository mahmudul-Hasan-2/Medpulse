import { z } from "zod";
export declare const createAppointmentSchema: z.ZodObject<{
    body: z.ZodObject<{
        branchId: z.ZodString;
        patientId: z.ZodOptional<z.ZodString>;
        doctorId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        serviceId: z.ZodString;
        slotStart: z.ZodString;
        slotEnd: z.ZodString;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const updateAppointmentStatusSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    body: z.ZodObject<{
        status: z.ZodEnum<{
            PENDING: "PENDING";
            CONFIRMED: "CONFIRMED";
            CHECKED_IN: "CHECKED_IN";
            COMPLETED: "COMPLETED";
            CANCELLED: "CANCELLED";
            NO_SHOW: "NO_SHOW";
            IN_CONSULTATION: "IN_CONSULTATION";
        }>;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=appointment.schema.d.ts.map