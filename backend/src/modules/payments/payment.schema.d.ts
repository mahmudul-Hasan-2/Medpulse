import { z } from "zod";
export declare const recordPaymentSchema: z.ZodObject<{
    body: z.ZodObject<{
        branchId: z.ZodString;
        appointmentId: z.ZodString;
        patientId: z.ZodString;
        amount: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        paidAmount: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>;
        currency: z.ZodDefault<z.ZodOptional<z.ZodString>>;
        method: z.ZodEnum<{
            CASH: "CASH";
            CARD: "CARD";
            MOBILE_WALLET: "MOBILE_WALLET";
            INSURANCE: "INSURANCE";
            BANK_TRANSFER: "BANK_TRANSFER";
        }>;
        transactionRef: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=payment.schema.d.ts.map