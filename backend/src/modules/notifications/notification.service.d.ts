import type { Server as SocketServer } from "socket.io";
export type NotificationChannel = "IN_APP" | "EMAIL" | "SMS";
export declare class NotificationService {
    listForUser(userId: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        channel: "IN_APP" | "EMAIL" | "SMS";
        isRead: boolean;
        readAt: Date | null;
        title: string;
    }[]>;
    createNotification(input: {
        userId: string;
        channel?: NotificationChannel | "PUSH";
        title: string;
        message: string;
    }, io?: SocketServer): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        channel: "IN_APP" | "EMAIL" | "SMS";
        isRead: boolean;
        readAt: Date | null;
        title: string;
    }>;
    markAsRead(id: string, userId: string): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        channel: "IN_APP" | "EMAIL" | "SMS";
        isRead: boolean;
        readAt: Date | null;
        title: string;
    }>;
}
export declare const notificationService: NotificationService;
//# sourceMappingURL=notification.service.d.ts.map