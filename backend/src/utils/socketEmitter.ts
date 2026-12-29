import type { Request } from "express";
import type { Server as SocketServer } from "socket.io";

export function getIo(req?: Request): SocketServer | undefined {
  return req?.app.get("io") as SocketServer | undefined;
}

export function emitQueueUpdate(
  io: SocketServer | undefined,
  branchId: string,
  event: string,
  payload: unknown,
) {
  if (!io) return;
  io.to(`queue:branch:${branchId}`).emit(event, payload);
}

export function emitLabUpdate(
  io: SocketServer | undefined,
  branchId: string,
  event: string,
  payload: unknown,
) {
  if (!io) return;
  io.to(`lab:branch:${branchId}`).emit(event, payload);
}

export function emitUserNotification(
  io: SocketServer | undefined,
  userId: string,
  payload: unknown,
) {
  if (!io) return;
  io.to(`user:${userId}`).emit("notification:new", payload);
}
