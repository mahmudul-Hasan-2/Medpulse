import crypto from "node:crypto";
import type { Server as SocketServer } from "socket.io";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitQueueUpdate } from "../../utils/socketEmitter";

export class QueueService {
  async getBranchQueue(branchId: string, dateStr?: string) {
    const items = await db.orm.public.Queue.where((q) =>
      q.branchId.eq(branchId),
    ).all();

    const filtered = dateStr
      ? items.filter((q) => q.queueDate.toISOString().startsWith(dateStr))
      : items;

    return filtered.sort((a, b) => a.tokenNumber - b.tokenNumber);
  }

  async checkInAppointment(
    input: {
      appointmentId: string;
      doctorId?: string | null;
      queueDate?: string;
    },
    io?: SocketServer,
  ) {
    const appt = await db.orm.public.Appointment.where((a) =>
      a.id.eq(input.appointmentId),
    ).first();

    if (!appt || appt.deletedAt) {
      throw ApiError.notFound("Appointment not found");
    }

    const existingToken = await db.orm.public.Queue.where((q) =>
      q.appointmentId.eq(appt.id),
    ).first();

    if (existingToken) {
      return existingToken;
    }

    const datePart = input.queueDate ?? new Date().toISOString().slice(0, 10);
    const queueDate = new Date(`${datePart}T00:00:00.000Z`);

    const sameBranchDay = await db.orm.public.Queue.where((q) =>
      q.branchId.eq(appt.branchId),
    ).all();

    const dayTokens = sameBranchDay.filter((q) =>
      q.queueDate.toISOString().startsWith(datePart),
    );
    const nextToken =
      dayTokens.reduce((max, item) => Math.max(max, item.tokenNumber), 0) + 1;

    const now = new Date();
    const queueEntry = await db.orm.public.Queue.create({
      id: crypto.randomUUID(),
      branchId: appt.branchId,
      appointmentId: appt.id,
      doctorId: input.doctorId !== undefined ? input.doctorId : appt.doctorId,
      queueDate,
      tokenNumber: nextToken,
      status: "WAITING",
      updatedAt: now,
    });

    await db.orm.public.Appointment.where((a) => a.id.eq(appt.id)).update({
      status: "CHECKED_IN",
      updatedAt: now,
    });

    emitQueueUpdate(io, appt.branchId, "queue:token-created", queueEntry);
    return queueEntry;
  }

  async updateQueueStatus(
    id: string,
    status: "WAITING" | "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED",
    io?: SocketServer,
  ) {
    const entry = await db.orm.public.Queue.where((q) => q.id.eq(id)).first();

    if (!entry) {
      throw ApiError.notFound("Queue entry not found");
    }

    const now = new Date();
    const [updated] = await db.orm.public.Queue.where((q) =>
      q.id.eq(entry.id),
    ).update({
      status,
      ...(status === "CALLED" ? { calledAt: now } : {}),
      ...(status === "COMPLETED" ? { completedAt: now } : {}),
      updatedAt: now,
    });

    if (status === "IN_SERVICE") {
      await db.orm.public.Appointment.where((a) =>
        a.id.eq(entry.appointmentId),
      ).update({ status: "IN_CONSULTATION", updatedAt: now });
    } else if (status === "COMPLETED") {
      await db.orm.public.Appointment.where((a) =>
        a.id.eq(entry.appointmentId),
      ).update({ status: "COMPLETED", updatedAt: now });
    }

    emitQueueUpdate(io, entry.branchId, "queue:status-updated", updated);
    return updated;
  }
}

export const queueService = new QueueService();
