import { z } from "zod";
export declare const createSampleSchema: z.ZodObject<{
    body: z.ZodObject<{
        branchId: z.ZodString;
        appointmentId: z.ZodString;
        patientId: z.ZodString;
        serviceId: z.ZodString;
        sampleType: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const updateSampleStatusSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    body: z.ZodObject<{
        status: z.ZodEnum<{
            COMPLETED: "COMPLETED";
            COLLECTED: "COLLECTED";
            RECEIVED: "RECEIVED";
            PROCESSING: "PROCESSING";
            REJECTED: "REJECTED";
        }>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const uploadReportSchema: z.ZodObject<{
    body: z.ZodObject<{
        labSampleId: z.ZodString;
        patientId: z.ZodString;
        findings: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        resultData: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        fileUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const approveReportSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    body: z.ZodObject<{
        publish: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
        findings: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=lab.schema.d.ts.map