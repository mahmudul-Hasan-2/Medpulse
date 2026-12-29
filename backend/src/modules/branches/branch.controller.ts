import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { branchService } from "./branch.service";

export const listBranchesController = asyncHandler(
  async (req: Request, res: Response) => {
    const includeInactive = req.query.includeInactive === "true";
    const branches = await branchService.listBranches(includeInactive);
    res.status(200).json({ success: true, data: branches });
  },
);

export const getBranchController = asyncHandler(
  async (req: Request, res: Response) => {
    const branch = await branchService.getBranchById(
      getParam(req.params.id, "id"),
    );
    res.status(200).json({ success: true, data: branch });
  },
);

export const createBranchController = asyncHandler(
  async (req: Request, res: Response) => {
    const branch = await branchService.createBranch(req.body);
    res.status(201).json({ success: true, data: branch });
  },
);

export const updateBranchController = asyncHandler(
  async (req: Request, res: Response) => {
    const branch = await branchService.updateBranch(
      getParam(req.params.id, "id"),
      req.body,
    );
    res.status(200).json({ success: true, data: branch });
  },
);
