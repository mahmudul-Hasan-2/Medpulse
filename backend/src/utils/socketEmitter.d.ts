import type { Request } from "express";
import type { Server as SocketServer } from "socket.io";
export declare function getIo(req?: Request): SocketServer | undefined;
export declare function emitQueueUpdate(io: SocketServer | undefined, branchId: string, event: string, payload: unknown): void;
export declare function emitLabUpdate(io: SocketServer | undefined, branchId: string, event: string, payload: unknown): void;
export declare function emitUserNotification(io: SocketServer | undefined, userId: string, payload: unknown): void;
//# sourceMappingURL=socketEmitter.d.ts.map