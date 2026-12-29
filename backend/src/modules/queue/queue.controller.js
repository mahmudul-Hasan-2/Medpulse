import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { getIo } from "../../utils/socketEmitter";
import { queueService } from "./queue.service";
export const getBranchQueueController = asyncHandler(async (req, res) => {
    const date = typeof req.query.date === "string" ? req.query.date : undefined;
    const queue = await queueService.getBranchQueue(getParam(req.params.branchId, "branchId"), date);
    res.status(200).json({ success: true, data: queue });
});
export const checkInQueueController = asyncHandler(async (req, res) => {
    const entry = await queueService.checkInAppointment(req.body, getIo(req));
    res.status(201).json({ success: true, data: entry });
});
export const updateQueueStatusController = asyncHandler(async (req, res) => {
    const updated = await queueService.updateQueueStatus(getParam(req.params.id, "id"), req.body.status, getIo(req));
    res.status(200).json({ success: true, data: updated });
});
//# sourceMappingURL=queue.controller.js.map