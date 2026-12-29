export function getIo(req) {
    return req?.app.get("io");
}
export function emitQueueUpdate(io, branchId, event, payload) {
    if (!io)
        return;
    io.to(`queue:branch:${branchId}`).emit(event, payload);
}
export function emitLabUpdate(io, branchId, event, payload) {
    if (!io)
        return;
    io.to(`lab:branch:${branchId}`).emit(event, payload);
}
export function emitUserNotification(io, userId, payload) {
    if (!io)
        return;
    io.to(`user:${userId}`).emit("notification:new", payload);
}
//# sourceMappingURL=socketEmitter.js.map