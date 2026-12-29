import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { getIo } from "../../utils/socketEmitter";
import { labService } from "./lab.service";

export const listSamplesController = asyncHandler(
  async (req: Request, res: Response) => {
    const branchId =
      typeof req.query.branchId === "string" ? req.query.branchId : undefined;
    const data = await labService.listSamples(branchId);
    res.status(200).json({ success: true, data });
  },
);

export const createSampleController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const sample = await labService.createSample(
      req.user.sub,
      req.body,
      getIo(req),
    );
    res.status(201).json({ success: true, data: sample });
  },
);

export const updateSampleStatusController = asyncHandler(
  async (req: Request, res: Response) => {
    const sample = await labService.updateSampleStatus(
      getParam(req.params.id, "id"),
      req.body.status,
      getIo(req),
    );
    res.status(200).json({ success: true, data: sample });
  },
);

export const uploadReportController = asyncHandler(
  async (req: Request, res: Response) => {
    const report = await labService.uploadReport(req.body, getIo(req));
    res.status(201).json({ success: true, data: report });
  },
);

export const approveReportController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const report = await labService.approveAndNotifyReport(
      getParam(req.params.id, "id"),
      req.user.sub,
      req.body,
      getIo(req),
    );
    res.status(200).json({ success: true, data: report });
  },
);
