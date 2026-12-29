import BigNumber from "bignumber.js";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
export class DashboardService {
    async getPatientDashboard(userId) {
        const user = await db.orm.public.User.where((u) => u.id.eq(userId)).first();
        if (!user || user.deletedAt) {
            throw ApiError.notFound("Patient user not found");
        }
        const profile = await db.orm.public.PatientProfile.where((p) => p.userId.eq(userId)).first();
        const appointments = (await db.orm.public.Appointment.where((a) => a.patientId.eq(userId)).all()).filter((a) => !a.deletedAt);
        const reports = profile
            ? (await db.orm.public.Report.where((r) => r.patientId.eq(profile.id)).all()).filter((r) => !r.deletedAt && r.status === "PUBLISHED")
            : [];
        const payments = profile
            ? (await db.orm.public.Payment.where((p) => p.patientId.eq(profile.id)).all()).filter((p) => !p.deletedAt)
            : [];
        const notifications = (await db.orm.public.Notification.where((n) => n.userId.eq(userId)).all()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        const totalPaid = payments.reduce((acc, p) => acc.plus(new BigNumber(String(p.paidAmount))), new BigNumber(0));
        return {
            profile,
            summary: {
                totalAppointments: appointments.length,
                upcomingAppointments: appointments.filter((a) => a.status === "PENDING" ||
                    a.status === "CONFIRMED" ||
                    a.status === "CHECKED_IN").length,
                publishedReports: reports.length,
                unreadNotifications: notifications.filter((n) => !n.isRead).length,
                totalPaid: totalPaid.toFixed(2),
            },
            appointments,
            reports,
            payments,
            notifications: notifications.slice(0, 10),
        };
    }
    async getAdminStats(branchId) {
        const branches = (await db.orm.public.Branch.where((b) => b.deletedAt.isNull()).all()).filter((b) => (!branchId ? true : b.id === branchId));
        const appointments = (await db.orm.public.Appointment.where((a) => a.deletedAt.isNull()).all()).filter((a) => (!branchId ? true : a.branchId === branchId));
        const queueItems = (await db.orm.public.Queue.where((q) => q.branchId.eq(q.branchId)).all()).filter((q) => (!branchId ? true : q.branchId === branchId));
        const samples = (await db.orm.public.LabSample.where((s) => s.deletedAt.isNull()).all()).filter((s) => (!branchId ? true : s.branchId === branchId));
        const payments = (await db.orm.public.Payment.where((p) => p.deletedAt.isNull()).all()).filter((p) => (!branchId ? true : p.branchId === branchId));
        const totalRevenue = payments.reduce((sum, p) => sum.plus(new BigNumber(String(p.paidAmount))), new BigNumber(0));
        return {
            branchFilter: branchId ?? "ALL",
            activeBranches: branches.filter((b) => b.isActive).length,
            appointments: {
                total: appointments.length,
                checkedIn: appointments.filter((a) => a.status === "CHECKED_IN").length,
                completed: appointments.filter((a) => a.status === "COMPLETED").length,
                cancelled: appointments.filter((a) => a.status === "CANCELLED").length,
            },
            queue: {
                totalTokens: queueItems.length,
                waiting: queueItems.filter((q) => q.status === "WAITING").length,
                called: queueItems.filter((q) => q.status === "CALLED").length,
                inService: queueItems.filter((q) => q.status === "IN_ROOM").length,
            },
            lab: {
                totalSamples: samples.length,
                processing: samples.filter((s) => s.status === "COLLECTED" ||
                    s.status === "RECEIVED" ||
                    s.status === "PROCESSING").length,
                completed: samples.filter((s) => s.status === "COMPLETED").length,
            },
            revenue: {
                totalCollected: totalRevenue.toFixed(2),
                currency: "USD",
            },
        };
    }
}
export const dashboardService = new DashboardService();
//# sourceMappingURL=dashboard.service.js.map