import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { paymentService } from "./payment.service";

export const listPaymentsController = asyncHandler(
  async (req: Request, res: Response) => {
    const branchId =
      typeof req.query.branchId === "string" ? req.query.branchId : undefined;
    const payments = await paymentService.listPayments(branchId);
    res.status(200).json({ success: true, data: payments });
  },
);

export const recordPaymentController = asyncHandler(
  async (req: Request, res: Response) => {
    const payment = await paymentService.recordPayment(req.body);
    res.status(201).json({ success: true, data: payment });
  },
);
