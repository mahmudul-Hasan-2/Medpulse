import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { dashboardService } from "./dashboard.service";

export const patientDashboardController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const targetUserId =
      req.user.role === "PATIENT" || !req.query.userId
        ? req.user.sub
        : String(req.query.userId);
    const data = await dashboardService.getPatientDashboard(targetUserId);
    res.status(200).json({ success: true, data });
  },
);

export const adminDashboardStatsController = asyncHandler(
  async (req: Request, res: Response) => {
    const branchId =
      typeof req.query.branchId === "string" ? req.query.branchId : undefined;
    const stats = await dashboardService.getAdminStats(branchId);
    res.status(200).json({ success: true, data: stats });
  },
);
