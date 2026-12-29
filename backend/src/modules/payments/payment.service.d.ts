import BigNumber from "bignumber.js";
export declare class PaymentService {
    listPayments(branchId?: string): Promise<{
        id: string;
        branchId: string;
        appointmentId: string;
        patientId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | "FAILED";
        updatedAt: Date;
        amount: BigNumber;
        currency: string;
        invoiceNumber: string;
        method: string | null;
        paidAmount: BigNumber;
        paidAt: Date | null;
    }[]>;
    recordPayment(input: {
        branchId: string;
        appointmentId: string;
        patientId: string;
        amount: string | number;
        paidAmount?: string | number;
        currency?: string;
        method: "CASH" | "CARD" | "MOBILE_WALLET" | "INSURANCE" | "BANK_TRANSFER";
        transactionRef?: string | null;
    }): Promise<{
        id: string;
        branchId: string;
        appointmentId: string;
        patientId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | "FAILED";
        updatedAt: Date;
        amount: BigNumber;
        currency: string;
        invoiceNumber: string;
        method: string | null;
        paidAmount: BigNumber;
        paidAt: Date | null;
    }>;
}
export declare const paymentService: PaymentService;
//# sourceMappingURL=payment.service.d.ts.map