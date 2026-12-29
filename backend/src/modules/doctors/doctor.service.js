import crypto from "node:crypto";
import BigNumber from "bignumber.js";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
export class DoctorService {
    async listDoctors(filters) {
        const profiles = await db.orm.public.DoctorProfile.where((d) => d.deletedAt.isNull()).all();
        return profiles.filter((p) => {
            if (filters?.branchId && p.branchId !== filters.branchId)
                return false;
            if (filters?.specialtyId && p.specialtyId !== filters.specialtyId)
                return false;
            return true;
        });
    }
    async getDoctorById(id) {
        const doctor = await db.orm.public.DoctorProfile.where((d) => d.id.eq(id)).first();
        if (!doctor || doctor.deletedAt) {
            throw ApiError.notFound("Doctor profile not found");
        }
        return doctor;
    }
    async createOrUpdateProfile(input) {
        const user = await db.orm.public.User.where((u) => u.id.eq(input.userId)).first();
        if (!user || user.deletedAt) {
            throw ApiError.notFound("Target user not found");
        }
        const branch = await db.orm.public.Branch.where((b) => b.id.eq(input.branchId)).first();
        if (!branch || branch.deletedAt) {
            throw ApiError.notFound("Branch not found");
        }
        const specialty = await db.orm.public.Specialty.where((s) => s.id.eq(input.specialtyId)).first();
        if (!specialty || specialty.deletedAt) {
            throw ApiError.notFound("Specialty not found");
        }
        const fee = new BigNumber(input.consultationFee);
        if (!fee.isFinite() || fee.isNegative()) {
            throw ApiError.badRequest("Invalid consultation fee");
        }
        const existing = await db.orm.public.DoctorProfile.where((d) => d.userId.eq(input.userId)).first();
        const now = new Date();
        const doctorCollection = db.orm.public.DoctorProfile;
        if (existing) {
            const patch = {
                branchId: input.branchId,
                specialtyId: input.specialtyId,
                licenseNumber: input.licenseNumber.trim(),
                consultationFee: fee,
                slotMinutes: input.slotMinutes ?? existing.slotMinutes,
                bio: input.bio !== undefined ? input.bio : existing.bio,
                isAvailable: input.isAvailable ?? existing.isAvailable,
                updatedAt: now,
            };
            const filteredDoctor = doctorCollection.where((d) => d.id.eq(existing.id));
            const rawUpdated = typeof filteredDoctor.updateFirst === "function"
                ? await filteredDoctor.updateFirst(patch)
                : typeof filteredDoctor.update === "function"
                    ? await filteredDoctor.update(patch)
                    : null;
            if (rawUpdated && typeof rawUpdated === "object") {
                if (Array.isArray(rawUpdated) &&
                    rawUpdated[0] &&
                    typeof rawUpdated[0] === "object") {
                    return { ...existing, ...rawUpdated[0] };
                }
                return { ...existing, ...rawUpdated };
            }
            return { ...existing, ...patch };
        }
        return db.orm.public.DoctorProfile.create({
            id: crypto.randomUUID(),
            userId: input.userId,
            branchId: input.branchId,
            specialtyId: input.specialtyId,
            licenseNumber: input.licenseNumber.trim(),
            consultationFee: fee,
            slotMinutes: input.slotMinutes ?? 20,
            bio: input.bio ?? null,
            isAvailable: input.isAvailable ?? true,
            updatedAt: now,
        });
    }
    async updateAvailability(id, input) {
        const doctor = await this.getDoctorById(id);
        const fee = input.consultationFee !== undefined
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
            ...(fee ? { consultationFee: fee } : {}),
            updatedAt: new Date(),
        };
        const doctorCollection = db.orm.public.DoctorProfile;
        const filteredDoctor = doctorCollection.where((d) => d.id.eq(doctor.id));
        const rawUpdated = typeof filteredDoctor.updateFirst === "function"
            ? await filteredDoctor.updateFirst(patch)
            : typeof filteredDoctor.update === "function"
                ? await filteredDoctor.update(patch)
                : null;
        if (rawUpdated && typeof rawUpdated === "object") {
            if (Array.isArray(rawUpdated) &&
                rawUpdated[0] &&
                typeof rawUpdated[0] === "object") {
                return { ...doctor, ...rawUpdated[0] };
            }
            return { ...doctor, ...rawUpdated };
        }
        return { ...doctor, ...patch };
    }
    async getAvailableSlots(doctorId, dateStr, startHour = 9, endHour = 17) {
        const doctor = await this.getDoctorById(doctorId);
        if (!doctor.isAvailable) {
            return { doctorId: doctor.id, date: dateStr, slots: [] };
        }
        const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
        if (Number.isNaN(dayStart.getTime())) {
            throw ApiError.badRequest("Invalid date");
        }
        const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);
        const existingAppointments = await db.orm.public.Appointment.where((a) => a.doctorId.eq(doctor.id)).all();
        const bookedStarts = new Set(existingAppointments
            .filter((a) => !a.deletedAt &&
            a.status !== "CANCELLED" &&
            a.status !== "NO_SHOW" &&
            a.slotStart >= dayStart &&
            a.slotStart <= dayEnd)
            .map((a) => a.slotStart.toISOString()));
        const slotMs = doctor.slotMinutes * 60 * 1000;
        const windowStart = new Date(`${dateStr}T${String(startHour).padStart(2, "0")}:00:00.000Z`);
        const windowEnd = new Date(`${dateStr}T${String(endHour).padStart(2, "0")}:00:00.000Z`);
        const slots = [];
        for (let t = windowStart.getTime(); t + slotMs <= windowEnd.getTime(); t += slotMs) {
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
//# sourceMappingURL=doctor.service.js.map