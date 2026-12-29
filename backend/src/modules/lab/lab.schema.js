import { z } from "zod";
export const createSampleSchema = z.object({
    body: z.object({
        branchId: z.string().min(1),
        appointmentId: z.string().min(1),
        patientId: z.string().min(1),
        serviceId: z.string().min(1),
        sampleType: z.string().min(2).max(100),
    }),
});
export const updateSampleStatusSchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        status: z.enum([
            "COLLECTED",
            "RECEIVED",
            "PROCESSING",
            "COMPLETED",
            "REJECTED",
        ]),
    }),
});
export const uploadReportSchema = z.object({
    body: z.object({
        labSampleId: z.string().min(1),
        patientId: z.string().min(1),
        findings: z.string().max(4000).nullable().optional(),
        resultData: z.record(z.string(), z.unknown()).optional(),
        fileUrl: z.string().url().nullable().optional(),
    }),
});
export const approveReportSchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        publish: z.boolean().optional().default(true),
        findings: z.string().max(4000).optional(),
    }),
});
//# sourceMappingURL=lab.schema.js.map