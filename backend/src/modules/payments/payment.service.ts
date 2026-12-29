import crypto from "node:crypto";
import BigNumber from "bignumber.js";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";

export class PaymentService {
  async listPayments(branchId?: string) {
    const payments = await db.orm.public.Payment.where((p) =>
      p.deletedAt.isNull(),
    ).all();
    return branchId
      ? payments.filter((p) => p.branchId === branchId)
      : payments;
  }

  async recordPayment(input: {
    branchId: string;
    appointmentId: string;
    patientId: string;
    amount: string | number;
    paidAmount?: string | number;
    currency?: string;
    method: "CASH" | "CARD" | "MOBILE_WALLET" | "INSURANCE" | "BANK_TRANSFER";
    transactionRef?: string | null;
  }) {
    const amountBn = new BigNumber(input.amount);
    const paidBn = new BigNumber(
      input.paidAmount !== undefined ? input.paidAmount : input.amount,
    );

    if (
      !amountBn.isFinite() ||
      amountBn.lte(0) ||
      !paidBn.isFinite() ||
      paidBn.lt(0)
    ) {
      throw ApiError.badRequest("Invalid payment amount");
    }

    const status = paidBn.gte(amountBn)
      ? "PAID"
      : paidBn.gt(0)
        ? "PARTIAL"
        : "PENDING";

    const now = new Date();
    const invoiceNumber = `INV-${now.getUTCFullYear()}-${crypto
      .randomUUID()
      .slice(0, 6)
      .toUpperCase()}`;

    return db.orm.public.Payment.create({
      id: crypto.randomUUID(),
      invoiceNumber,
      branchId: input.branchId,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      amount: amountBn,
      paidAmount: paidBn,
      currency: (input.currency ?? "USD").toUpperCase(),
      method: input.method,
      status,
      transactionRef: input.transactionRef ?? null,
      paidAt: paidBn.gt(0) ? now : null,
      updatedAt: now,
    });
  }
}

export const paymentService = new PaymentService();
