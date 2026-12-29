import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { getParam } from "../../utils/params";
import { getIo } from "../../utils/socketEmitter";
import { notificationService } from "./notification.service";

export const listMyNotificationsController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const items = await notificationService.listForUser(req.user.sub);
    res.status(200).json({ success: true, data: items });
  },
);

export const sendNotificationController = asyncHandler(
  async (req: Request, res: Response) => {
    const created = await notificationService.createNotification(
      req.body,
      getIo(req),
    );
    res.status(201).json({ success: true, data: created });
  },
);

export const markNotificationReadController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const updated = await notificationService.markAsRead(
      getParam(req.params.id, "id"),
      req.user.sub,
    );
    res.status(200).json({ success: true, data: updated });
  },
);
