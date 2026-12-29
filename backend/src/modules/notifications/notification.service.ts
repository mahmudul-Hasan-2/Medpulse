import crypto from "node:crypto";
import type { Server as SocketServer } from "socket.io";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitUserNotification } from "../../utils/socketEmitter";

export type NotificationChannel = "IN_APP" | "EMAIL" | "SMS";

export class NotificationService {
  async listForUser(userId: string) {
    const items = await db.orm.public.Notification.where((n) =>
      n.userId.eq(userId),
    ).all();
    return items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNotification(
    input: {
      userId: string;
      channel?: NotificationChannel | "PUSH";
      title: string;
      message: string;
    },
    io?: SocketServer,
  ) {
    const resolvedChannel: NotificationChannel =
      input.channel === "EMAIL" || input.channel === "SMS"
        ? input.channel
        : "IN_APP";

    const created = await db.orm.public.Notification.create({
      id: crypto.randomUUID(),
      userId: input.userId,
      channel: resolvedChannel,
      title: input.title,
      message: input.message,
      isRead: false,
    });

    emitUserNotification(io, input.userId, created);
    return created;
  }

  async markAsRead(id: string, userId: string) {
    const existing = await db.orm.public.Notification.where((n) =>
      n.id.eq(id),
    ).first();

    if (!existing) {
      throw ApiError.notFound("Notification not found");
    }

    if (existing.userId !== userId) {
      throw ApiError.forbidden("Cannot update another user's notification");
    }

    const patch = {
      isRead: true,
      readAt: new Date(),
    };

    const notificationCollection = db.orm.public.Notification as unknown as {
      where: (fn: (n: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const filteredNotification = notificationCollection.where((n) =>
      n.id.eq(id),
    );
    const rawUpdated =
      typeof filteredNotification.updateFirst === "function"
        ? await filteredNotification.updateFirst(patch)
        : typeof filteredNotification.update === "function"
          ? await filteredNotification.update(patch)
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
}

export const notificationService = new NotificationService();
