import crypto from "node:crypto";
import type { Server as SocketServer } from "socket.io";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitQueueUpdate } from "../../utils/socketEmitter";

type UpdateCapableCollection = {
  where: (fn: (row: { id: { eq: (val: string) => unknown } }) => unknown) => {
    update?: (data: Record<string, unknown>) => Promise<unknown>;
    updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
  };
};

async function applyUpdate<T extends Record<string, unknown>>(
  collection: unknown,
  id: string,
  existing: T,
  patch: Record<string, unknown>,
): Promise<T & Record<string, unknown>> {
  const typedCol = collection as UpdateCapableCollection;
  const filtered = typedCol.where((r) => r.id.eq(id));

  const rawUpdated =
    typeof filtered.updateFirst === "function"
      ? await filtered.updateFirst(patch)
      : typeof filtered.update === "function"
        ? await filtered.update(patch)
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

    await applyUpdate(db.orm.public.Appointment, appt.id, appt, {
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
    const updated = await applyUpdate(db.orm.public.Queue, entry.id, entry, {
      status,
      ...(status === "CALLED" ? { calledAt: now } : {}),
      ...(status === "COMPLETED" ? { completedAt: now } : {}),
      updatedAt: now,
    });

    if (status === "IN_SERVICE") {
      const appt = await db.orm.public.Appointment.where((a) =>
        a.id.eq(entry.appointmentId),
      ).first();
      if (appt) {
        await applyUpdate(db.orm.public.Appointment, appt.id, appt, {
          status: "IN_CONSULTATION",
          updatedAt: now,
        });
      }
    } else if (status === "COMPLETED") {
      const appt = await db.orm.public.Appointment.where((a) =>
        a.id.eq(entry.appointmentId),
      ).first();
      if (appt) {
        await applyUpdate(db.orm.public.Appointment, appt.id, appt, {
          status: "COMPLETED",
          updatedAt: now,
        });
      }
    }

    emitQueueUpdate(io, entry.branchId, "queue:status-updated", updated);
    return updated;
  }
}

export const queueService = new QueueService();
