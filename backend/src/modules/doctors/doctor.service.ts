import crypto from "node:crypto";
import BigNumber from "bignumber.js";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";

export class DoctorService {
  async listDoctors(filters?: { branchId?: string; specialtyId?: string }) {
    const profiles = await db.orm.public.DoctorProfile.where((d) =>
      d.deletedAt.isNull(),
    ).all();

    return profiles.filter((p) => {
      if (filters?.branchId && p.branchId !== filters.branchId) return false;
      if (filters?.specialtyId && p.specialtyId !== filters.specialtyId)
        return false;
      return true;
    });
  }

  async getDoctorById(id: string) {
    const doctor = await db.orm.public.DoctorProfile.where((d) =>
      d.id.eq(id),
    ).first();

    if (!doctor || doctor.deletedAt) {
      throw ApiError.notFound("Doctor profile not found");
    }

    return doctor;
  }

  async createOrUpdateProfile(input: {
    userId: string;
    branchId: string;
    specialtyId: string;
    licenseNumber: string;
    consultationFee: string | number;
    slotMinutes?: number;
    bio?: string | null;
    isAvailable?: boolean;
  }) {
    const user = await db.orm.public.User.where((u) =>
      u.id.eq(input.userId),
    ).first();
    if (!user || user.deletedAt) {
      throw ApiError.notFound("Target user not found");
    }

    const branch = await db.orm.public.Branch.where((b) =>
      b.id.eq(input.branchId),
    ).first();
    if (!branch || branch.deletedAt) {
      throw ApiError.notFound("Branch not found");
    }

    const specialty = await db.orm.public.Specialty.where((s) =>
      s.id.eq(input.specialtyId),
    ).first();
    if (!specialty || specialty.deletedAt) {
      throw ApiError.notFound("Specialty not found");
    }

    const fee = new BigNumber(input.consultationFee);
    if (!fee.isFinite() || fee.isNegative()) {
      throw ApiError.badRequest("Invalid consultation fee");
    }

    const existing = await db.orm.public.DoctorProfile.where((d) =>
      d.userId.eq(input.userId),
    ).first();

    const now = new Date();
    const doctorCollection = db.orm.public.DoctorProfile as unknown as {
      where: (fn: (d: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    if (existing) {
      const patch = {
        branchId: input.branchId,
        specialtyId: input.specialtyId,
        licenseNumber: input.licenseNumber.trim(),
        consultationFee: fee as never,
        slotMinutes: input.slotMinutes ?? existing.slotMinutes,
        bio: input.bio !== undefined ? input.bio : existing.bio,
        isAvailable: input.isAvailable ?? existing.isAvailable,
        updatedAt: now,
      };

      const filteredDoctor = doctorCollection.where((d) =>
        d.id.eq(existing.id),
      );
      const rawUpdated =
        typeof filteredDoctor.updateFirst === "function"
          ? await filteredDoctor.updateFirst(patch)
          : typeof filteredDoctor.update === "function"
            ? await filteredDoctor.update(patch)
            : null;

      if (rawUpdated && typeof rawUpdated === "object") {
        if (
          Array.isArray(rawUpdated) &&
          rawUpdated[0] &&
          typeof rawUpdated[0] === "object"
        ) {
          return { ...existing, ...(rawUpdated[0] as Record<string, unknown>) };
        }
        return { ...existing, ...(rawUpdated as Record<string, unknown>) };
      }

      return { ...existing, ...patch };
    }

    return db.orm.public.DoctorProfile.create({
      id: crypto.randomUUID(),
      userId: input.userId,
      branchId: input.branchId,
      specialtyId: input.specialtyId,
      licenseNumber: input.licenseNumber.trim(),
      consultationFee: fee as never,
      slotMinutes: input.slotMinutes ?? 20,
      bio: input.bio ?? null,
      isAvailable: input.isAvailable ?? true,
      updatedAt: now,
    });
  }

  async updateAvailability(
    id: string,
    input: {
      isAvailable?: boolean;
      slotMinutes?: number;
      consultationFee?: string | number;
    },
  ) {
    const doctor = await this.getDoctorById(id);

    const fee =
      input.consultationFee !== undefined
        ? new BigNumber(input.consultationFee)
        : undefined;
    if (fee && (!fee.isFinite() || fee.isNegative())) {
      throw ApiError.badRequest("Invalid consultation fee");
    }

    const patch = {
      ...(input.isAvailable !== undefined
        ? { isAvailable: input.isAvailable }
        : {}),
      ...(input.slotMinutes !== undefined
        ? { slotMinutes: input.slotMinutes }
        : {}),
      ...(fee ? { consultationFee: fee as never } : {}),
      updatedAt: new Date(),
    };

    const doctorCollection = db.orm.public.DoctorProfile as unknown as {
      where: (fn: (d: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const filteredDoctor = doctorCollection.where((d) => d.id.eq(doctor.id));
    const rawUpdated =
      typeof filteredDoctor.updateFirst === "function"
        ? await filteredDoctor.updateFirst(patch)
        : typeof filteredDoctor.update === "function"
          ? await filteredDoctor.update(patch)
          : null;

    if (rawUpdated && typeof rawUpdated === "object") {
      if (
        Array.isArray(rawUpdated) &&
        rawUpdated[0] &&
        typeof rawUpdated[0] === "object"
      ) {
        return { ...doctor, ...(rawUpdated[0] as Record<string, unknown>) };
      }
      return { ...doctor, ...(rawUpdated as Record<string, unknown>) };
    }

    return { ...doctor, ...patch };
  }

  async getAvailableSlots(
    doctorId: string,
    dateStr: string,
    startHour = 9,
    endHour = 17,
  ) {
    const doctor = await this.getDoctorById(doctorId);
    if (!doctor.isAvailable) {
      return { doctorId: doctor.id, date: dateStr, slots: [] };
    }

    const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
    if (Number.isNaN(dayStart.getTime())) {
      throw ApiError.badRequest("Invalid date");
    }

    const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);
    const existingAppointments = await db.orm.public.Appointment.where((a) =>
      a.doctorId.eq(doctor.id),
    ).all();

    const bookedStarts = new Set(
      existingAppointments
        .filter(
          (a) =>
            !a.deletedAt &&
            a.status !== "CANCELLED" &&
            a.status !== "NO_SHOW" &&
            a.slotStart >= dayStart &&
            a.slotStart <= dayEnd,
        )
        .map((a) => a.slotStart.toISOString()),
    );

    const slotMs = doctor.slotMinutes * 60 * 1000;
    const windowStart = new Date(
      `${dateStr}T${String(startHour).padStart(2, "0")}:00:00.000Z`,
    );
    const windowEnd = new Date(
      `${dateStr}T${String(endHour).padStart(2, "0")}:00:00.000Z`,
    );

    const slots: { start: string; end: string; available: boolean }[] = [];
    for (
      let t = windowStart.getTime();
      t + slotMs <= windowEnd.getTime();
      t += slotMs
    ) {
      const s = new Date(t).toISOString();
      const e = new Date(t + slotMs).toISOString();
      slots.push({
        start: s,
        end: e,
        available: !bookedStarts.has(s),
      });
    }

    return {
      doctorId: doctor.id,
      branchId: doctor.branchId,
      slotMinutes: doctor.slotMinutes,
      date: dateStr,
      slots,
    };
  }
}

export const doctorService = new DoctorService();
