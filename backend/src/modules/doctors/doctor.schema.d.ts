import { z } from "zod";
export declare const upsertDoctorProfileSchema: z.ZodObject<{
    body: z.ZodObject<{
        userId: z.ZodString;
        branchId: z.ZodString;
        specialtyId: z.ZodString;
        licenseNumber: z.ZodString;
        consultationFee: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        slotMinutes: z.ZodDefault<z.ZodNumber>;
        bio: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        isAvailable: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const updateDoctorAvailabilitySchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    body: z.ZodObject<{
        isAvailable: z.ZodOptional<z.ZodBoolean>;
        slotMinutes: z.ZodOptional<z.ZodNumber>;
        consultationFee: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const slotsQuerySchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    query: z.ZodObject<{
        date: z.ZodString;
        startHour: z.ZodDefault<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
        endHour: z.ZodDefault<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=doctor.schema.d.ts.map