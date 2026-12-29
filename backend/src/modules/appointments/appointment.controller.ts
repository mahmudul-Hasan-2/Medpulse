import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { getIo } from "../../utils/socketEmitter";
import { appointmentService } from "./appointment.service";

export const listAppointmentsController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const branchId =
      typeof req.query.branchId === "string" ? req.query.branchId : undefined;
    const data = await appointmentService.listAppointments(req.user, branchId);
    res.status(200).json({ success: true, data });
  },
);

export const bookAppointmentController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const appt = await appointmentService.bookAppointment(
      req.user,
      req.body,
      getIo(req),
    );
    res.status(201).json({ success: true, data: appt });
  },
);

export const updateAppointmentStatusController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const id = getParam(req.params.id, "id");
    const updated = await appointmentService.updateStatus(
      id,
      req.user,
      req.body,
      getIo(req),
    );
    res.status(200).json({ success: true, data: updated });
  },
);
