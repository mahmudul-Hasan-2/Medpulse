import crypto from "node:crypto";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitQueueUpdate } from "../../utils/socketEmitter";
// Keyed in-memory lock to serialize concurrent slot booking attempts per resource+slot
const slotMutex = new Map();
async function withSlotLock(key, fn) {
    const prev = slotMutex.get(key) ?? Promise.resolve();
    let release;
    const current = new Promise((resolve) => {
        release = resolve;
    });
    const chained = prev.then(() => current);
    slotMutex.set(key, chained);
    await prev;
    try {
        return await fn();
    }
    finally {
        release();
        if (slotMutex.get(key) === chained) {
            slotMutex.delete(key);
        }
    }
}
function isUniqueConstraintError(err) {
    const msg = err instanceof Error ? err.message : String(err);
    const code = typeof err === "object" && err !== null && "code" in err
        ? String(err.code)
        : "";
    return (code === "23505" ||
        msg.includes("unique constraint") ||
        msg.includes("duplicate key"));
}
export class AppointmentService {
    async listAppointments(requester, branchId) {
        const all = await db.orm.public.Appointment.where((a) => a.deletedAt.isNull()).all();
        return all.filter((a) => {
            if (branchId && a.branchId !== branchId)
                return false;
            if (requester.role === "PATIENT") {
                return a.patientId === requester.sub;
            }
            return true;
        });
    }
    async bookAppointment(requester, input, io) {
        const targetPatientId = requester.role === "PATIENT"
            ? requester.sub
            : (input.patientId ?? requester.sub);
        const startDate = new Date(input.slotStart);
        const endDate = new Date(input.slotEnd);
        if (Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate <= startDate) {
            throw ApiError.badRequest("Invalid appointment time slot");
        }
        const branch = await db.orm.public.Branch.where((b) => b.id.eq(input.branchId)).first();
        if (!branch || branch.deletedAt || !branch.isActive) {
            throw ApiError.notFound("Active branch not found");
        }
        const normalizedServiceId = input.serviceId?.trim();
        if (!normalizedServiceId) {
            throw ApiError.badRequest("Please select an active service");
        }
        const service = await db.orm.public.Service.where((s) => s.id.eq(normalizedServiceId)).first();
        if (!service || service.deletedAt || !service.isActive) {
            throw ApiError.notFound("Active service not found");
        }
        if ("branchId" in service &&
            service.branchId &&
            service.branchId !== branch.id) {
            throw ApiError.badRequest("Selected service does not belong to this branch");
        }
        const patientUser = await db.orm.public.User.where((u) => u.id.eq(targetPatientId)).first();
        if (!patientUser || patientUser.deletedAt) {
            throw ApiError.notFound("Patient account not found");
        }
        const doctorId = input.doctorId ?? null;
        if (doctorId) {
            const doctor = await db.orm.public.DoctorProfile.where((d) => d.id.eq(doctorId)).first();
            if (!doctor || doctor.deletedAt || !doctor.isAvailable) {
                throw ApiError.conflict("Selected doctor is unavailable");
            }
            if (doctor.branchId !== branch.id) {
                throw ApiError.badRequest("Selected doctor does not belong to this branch");
            }
        }
        const lockResource = doctorId ?? service.id;
        const slotLockKey = `${branch.id}:${lockResource}:${startDate.toISOString()}`;
        return withSlotLock(slotLockKey, async () => {
            const matchingByLock = await db.orm.public.Appointment.where((a) => a.slotLockKey.eq(slotLockKey)).all();
            const hasActiveBooking = matchingByLock.some((existing) => !existing.deletedAt && existing.status !== "CANCELLED");
            if (hasActiveBooking) {
                throw ApiError.conflict("This time slot is already booked");
            }
            const now = new Date();
            const bookingRef = `APT-${now.getUTCFullYear()}-${crypto
                .randomUUID()
                .slice(0, 8)
                .toUpperCase()}`;
            try {
                const created = await db.orm.public.Appointment.create({
                    id: crypto.randomUUID(),
                    bookingRef,
                    branchId: branch.id,
                    patientId: targetPatientId,
                    doctorId,
                    serviceId: service.id,
                    slotStart: startDate,
                    slotEnd: endDate,
                    slotLockKey,
                    status: "CONFIRMED",
                    notes: input.notes ?? null,
                    updatedAt: now,
                });
                await db.orm.public.AuditLog.create({
                    id: crypto.randomUUID(),
                    actorId: requester.sub,
                    action: "CREATE_APPOINTMENT",
                    entityType: "Appointment",
                    entityId: created.id,
                    metadata: { bookingRef: created.bookingRef, slotLockKey },
                });
                emitQueueUpdate(io, branch.id, "appointment:booked", created);
                return created;
            }
            catch (err) {
                if (isUniqueConstraintError(err)) {
                    throw ApiError.conflict("Slot was just taken by another booking request. Please choose another slot.");
                }
                throw err;
            }
        });
    }
    async updateStatus(id, requester, input, io) {
        const appt = await db.orm.public.Appointment.where((a) => a.id.eq(id)).first();
        if (!appt || appt.deletedAt) {
            throw ApiError.notFound("Appointment not found");
        }
        if (requester.role === "PATIENT") {
            if (appt.patientId !== requester.sub) {
                throw ApiError.forbidden("Cannot modify another patient's appointment");
            }
            if (input.status !== "CANCELLED") {
                throw ApiError.forbidden("Patients can only cancel their own appointments");
            }
        }
        const now = new Date();
        const patch = {
            status: input.status,
            ...(input.notes !== undefined ? { notes: input.notes } : {}),
            ...(input.status === "CANCELLED" ? { cancelledAt: now } : {}),
            updatedAt: now,
        };
        const appointmentCollection = db.orm.public.Appointment;
        const filteredAppt = appointmentCollection.where((a) => a.id.eq(appt.id));
        const rawUpdated = typeof filteredAppt.updateFirst === "function"
            ? await filteredAppt.updateFirst(patch)
            : typeof filteredAppt.update === "function"
                ? await filteredAppt.update(patch)
                : null;
        const updated = rawUpdated && typeof rawUpdated === "object"
            ? Array.isArray(rawUpdated) &&
                rawUpdated[0] &&
                typeof rawUpdated[0] === "object"
                ? { ...appt, ...rawUpdated[0] }
                : { ...appt, ...rawUpdated }
            : { ...appt, ...patch };
        emitQueueUpdate(io, appt.branchId, "appointment:status-updated", updated);
        return updated;
    }
}
export const appointmentService = new AppointmentService();
//# sourceMappingURL=appointment.service.js.map