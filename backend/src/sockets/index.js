import { Server as SocketServer } from "socket.io";
import { env } from "../config/env";
import { verifyAccessToken } from "../utils/jwt";
export function createSocketServer(httpServer) {
    const io = new SocketServer(httpServer, {
        cors: {
            origin: env.CLIENT_ORIGIN,
            methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
            credentials: true,
        },
    });
    io.use((socket, next) => {
        const rawToken = socket.handshake.auth?.token ||
            socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");
        if (!rawToken) {
            return next();
        }
        try {
            socket.data.user = verifyAccessToken(rawToken);
            next();
        }
        catch {
            next(new Error("Invalid socket authentication token"));
        }
    });
    io.on("connection", (socket) => {
        socket.on("join:branch-queue", (branchId) => {
            if (typeof branchId === "string" && branchId.trim()) {
                socket.join(`queue:branch:${branchId.trim()}`);
            }
        });
        socket.on("leave:branch-queue", (branchId) => {
            if (typeof branchId === "string" && branchId.trim()) {
                socket.leave(`queue:branch:${branchId.trim()}`);
            }
        });
        socket.on("join:branch-lab", (branchId) => {
            if (typeof branchId === "string" && branchId.trim()) {
                socket.join(`lab:branch:${branchId.trim()}`);
            }
        });
        socket.on("leave:branch-lab", (branchId) => {
            if (typeof branchId === "string" && branchId.trim()) {
                socket.leave(`lab:branch:${branchId.trim()}`);
            }
        });
        socket.on("join:user", (userId) => {
            if (typeof userId === "string" && userId.trim()) {
                socket.join(`user:${userId.trim()}`);
            }
        });
    });
    return io;
}
//# sourceMappingURL=index.js.map