import BigNumber from "bignumber.js";
export declare class DashboardService {
    getPatientDashboard(userId: string): Promise<{
        profile: {
            id: string;
            createdAt: Date;
            deletedAt: Date | null;
            updatedAt: Date;
            address: string | null;
            userId: string;
            allergies: string | null;
            bloodGroup: string | null;
            dateOfBirth: Date;
            emergencyContact: string | null;
            gender: string;
            medicalRecordNo: string;
        } | null;
        summary: {
            totalAppointments: number;
            upcomingAppointments: number;
            publishedReports: number;
            unreadNotifications: number;
            totalPaid: string;
        };
        appointments: {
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
        }[];
        reports: {
            id: string;
            patientId: string;
            createdAt: Date;
            deletedAt: Date | null;
            status: "DRAFT" | "PENDING_REVIEW" | "VERIFIED" | "PUBLISHED";
            updatedAt: Date;
            labSampleId: string;
            verifiedById: string | null;
            fileUrl: string | null;
            findings: string | null;
            publishedAt: Date | null;
            reportNumber: string;
            resultData: import("@prisma/orm-postgres/contract-types").JsonValue;
            verifiedAt: Date | null;
        }[];
        payments: {
            id: string;
            branchId: string;
            appointmentId: string;
            patientId: string;
            createdAt: Date;
            deletedAt: Date | null;
            status: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | "FAILED";
            updatedAt: Date;
            amount: BigNumber;
            currency: string;
            invoiceNumber: string;
            method: string | null;
            paidAmount: BigNumber;
            paidAt: Date | null;
        }[];
        notifications: {
            message: string;
            id: string;
            createdAt: Date;
            userId: string;
            channel: "IN_APP" | "EMAIL" | "SMS";
            isRead: boolean;
            readAt: Date | null;
            title: string;
        }[];
    }>;
    getAdminStats(branchId?: string): Promise<{
        branchFilter: string;
        activeBranches: number;
        appointments: {
            total: number;
            checkedIn: number;
            completed: number;
            cancelled: number;
        };
        queue: {
            totalTokens: number;
            waiting: number;
            called: number;
            inService: number;
        };
        lab: {
            totalSamples: number;
            processing: number;
            completed: number;
        };
        revenue: {
            totalCollected: string;
            currency: string;
        };
    }>;
}
export declare const dashboardService: DashboardService;
//# sourceMappingURL=dashboard.service.d.ts.map