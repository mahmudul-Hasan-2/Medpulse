import crypto from "node:crypto";
import type { Server as SocketServer } from "socket.io";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitUserNotification } from "../../utils/socketEmitter";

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
      channel?: "IN_APP" | "EMAIL" | "SMS" | "PUSH";
      title: string;
      message: string;
    },
    io?: SocketServer,
  ) {
    const created = await db.orm.public.Notification.create({
      id: crypto.randomUUID(),
      userId: input.userId,
      channel: input.channel ?? "IN_APP",
      title: input.title,
      message: input.message,
      isRead: false,
      sentAt: new Date(),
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

    const [updated] = await db.orm.public.Notification.where((n) =>
      n.id.eq(id),
    ).update({
      isRead: true,
      readAt: new Date(),
    });

    return updated;
  }
}

export const notificationService = new NotificationService();
