import { z } from "zod";
export const createNotificationSchema = z.object({
    body: z.object({
        userId: z.string().min(1),
        channel: z
            .enum(["IN_APP", "EMAIL", "SMS", "PUSH"])
            .optional()
            .default("IN_APP"),
        title: z.string().min(1).max(200),
        message: z.string().min(1).max(1000),
    }),
});
//# sourceMappingURL=notification.schema.js.map