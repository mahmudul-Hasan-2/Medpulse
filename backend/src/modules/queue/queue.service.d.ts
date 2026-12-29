import type { Server as SocketServer } from "socket.io";
export declare class QueueService {
    getBranchQueue(branchId: string, dateStr?: string): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        appointmentId: string;
        createdAt: Date;
        status: "WAITING" | "CALLED" | "IN_ROOM" | "SERVED" | "SKIPPED";
        updatedAt: Date;
        calledAt: Date | null;
        queueDate: Date;
        servedAt: Date | null;
        tokenNumber: number;
    }[]>;
    checkInAppointment(input: {
        appointmentId: string;
        doctorId?: string | null;
        queueDate?: string;
    }, io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        appointmentId: string;
        createdAt: Date;
        status: "WAITING" | "CALLED" | "IN_ROOM" | "SERVED" | "SKIPPED";
        updatedAt: Date;
        calledAt: Date | null;
        queueDate: Date;
        servedAt: Date | null;
        tokenNumber: number;
    }>;
    updateQueueStatus(id: string, status: "WAITING" | "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED", io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        appointmentId: string;
        createdAt: Date;
        status: "WAITING" | "CALLED" | "IN_ROOM" | "SERVED" | "SKIPPED";
        updatedAt: Date;
        calledAt: Date | null;
        queueDate: Date;
        servedAt: Date | null;
        tokenNumber: number;
    } & Record<string, unknown>>;
}
export declare const queueService: QueueService;
//# sourceMappingURL=queue.service.d.ts.map