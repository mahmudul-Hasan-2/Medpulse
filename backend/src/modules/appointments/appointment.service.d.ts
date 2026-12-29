import type { Server as SocketServer } from "socket.io";
import type { UserRole } from "../../utils/jwt";
export declare class AppointmentService {
    listAppointments(requester: {
        sub: string;
        role: UserRole;
    }, branchId?: string): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        patientId: string;
        serviceId: string;
        bookingRef: string;
        createdAt: Date;
        deletedAt: Date | null;
        notes: string | null;
        slotEnd: Date;
        slotLockKey: string | null;
        slotStart: Date;
        status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
        updatedAt: Date;
    }[]>;
    bookAppointment(requester: {
        sub: string;
        role: UserRole;
    }, input: {
        branchId: string;
        patientId?: string;
        doctorId?: string | null;
        serviceId: string;
        slotStart: string;
        slotEnd: string;
        notes?: string | null;
    }, io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        patientId: string;
        serviceId: string;
        bookingRef: string;
        createdAt: Date;
        deletedAt: Date | null;
        notes: string | null;
        slotEnd: Date;
        slotLockKey: string | null;
        slotStart: Date;
        status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
        updatedAt: Date;
    }>;
    updateStatus(id: string, requester: {
        sub: string;
        role: UserRole;
    }, input: {
        status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "IN_CONSULTATION" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
        notes?: string | null;
    }, io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        doctorId: string | null;
        patientId: string;
        serviceId: string;
        bookingRef: string;
        createdAt: Date;
        deletedAt: Date | null;
        notes: string | null;
        slotEnd: Date;
        slotLockKey: string | null;
        slotStart: Date;
        status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
        updatedAt: Date;
    } | {
        updatedAt: Date;
        cancelledAt?: Date;
        notes: string | null;
        status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED" | "NO_SHOW" | "IN_CONSULTATION";
        id: string;
        branchId: string;
        doctorId: string | null;
        patientId: string;
        serviceId: string;
        bookingRef: string;
        createdAt: Date;
        deletedAt: Date | null;
        slotEnd: Date;
        slotLockKey: string | null;
        slotStart: Date;
    }>;
}
export declare const appointmentService: AppointmentService;
//# sourceMappingURL=appointment.service.d.ts.map