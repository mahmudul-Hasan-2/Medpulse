import { z } from "zod";
export const recordPaymentSchema = z.object({
    body: z.object({
        branchId: z.string().min(1),
        appointmentId: z.string().min(1),
        patientId: z.string().min(1),
        amount: z.union([z.string(), z.number()]),
        paidAmount: z.union([z.string(), z.number()]).optional(),
        currency: z.string().min(3).max(5).optional().default("USD"),
        method: z.enum([
            "CASH",
            "CARD",
            "MOBILE_WALLET",
            "INSURANCE",
            "BANK_TRANSFER",
        ]),
        transactionRef: z.string().max(120).nullable().optional(),
    }),
});
//# sourceMappingURL=payment.schema.js.map