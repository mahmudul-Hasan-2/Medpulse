import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { branchService } from "./branch.service";
export const listBranchesController = asyncHandler(async (req, res) => {
    const includeInactive = req.query.includeInactive === "true";
    const branches = await branchService.listBranches(includeInactive);
    res.status(200).json({ success: true, data: branches });
});
export const getBranchController = asyncHandler(async (req, res) => {
    const branch = await branchService.getBranchById(getParam(req.params.id, "id"));
    res.status(200).json({ success: true, data: branch });
});
export const createBranchController = asyncHandler(async (req, res) => {
    const branch = await branchService.createBranch(req.body);
    res.status(201).json({ success: true, data: branch });
});
export const updateBranchController = asyncHandler(async (req, res) => {
    const branch = await branchService.updateBranch(getParam(req.params.id, "id"), req.body);
    res.status(200).json({ success: true, data: branch });
});
//# sourceMappingURL=branch.controller.js.map