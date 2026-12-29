import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { doctorService } from "./doctor.service";

export const listDoctorsController = asyncHandler(
  async (req: Request, res: Response) => {
    const filters: { branchId?: string; specialtyId?: string } = {};
    if (typeof req.query.branchId === "string") {
      filters.branchId = req.query.branchId;
    }
    if (typeof req.query.specialtyId === "string") {
      filters.specialtyId = req.query.specialtyId;
    }
    const doctors = await doctorService.listDoctors(filters);
    res.status(200).json({ success: true, data: doctors });
  },
);

export const getDoctorController = asyncHandler(
  async (req: Request, res: Response) => {
    const doctor = await doctorService.getDoctorById(
      getParam(req.params.id, "id"),
    );
    res.status(200).json({ success: true, data: doctor });
  },
);

export const upsertDoctorProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    const profile = await doctorService.createOrUpdateProfile(req.body);
    res.status(201).json({ success: true, data: profile });
  },
);

export const updateDoctorAvailabilityController = asyncHandler(
  async (req: Request, res: Response) => {
    const updated = await doctorService.updateAvailability(
      getParam(req.params.id, "id"),
      req.body,
    );
    res.status(200).json({ success: true, data: updated });
  },
);

export const getDoctorSlotsController = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await doctorService.getAvailableSlots(
      getParam(req.params.id, "id"),
      String(req.query.date),
      Number(req.query.startHour ?? 9),
      Number(req.query.endHour ?? 17),
    );
    res.status(200).json({ success: true, data });
  },
);
