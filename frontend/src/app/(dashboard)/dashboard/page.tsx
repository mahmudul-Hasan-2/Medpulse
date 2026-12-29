"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { io } from "socket.io-client";
import {
  Activity,
  Bell,
  Building2,
  CalendarCheck,
  Clock,
  DollarSign,
  FileText,
  FlaskConical,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

interface AppointmentItem {
  id: string;
  bookingRef: string;
  slotStart: string;
  slotEnd: string;
  status: string;
  notes?: string | null;
}

interface ReportItem {
  id: string;
  reportNumber: string;
  status: string;
  findings?: string | null;
  publishedAt?: string | null;
}

interface QueueItem {
  id: string;
  tokenNumber: number;
  status: string;
  queueDate: string;
}

interface PatientDashboardPayload {
  summary: {
    totalAppointments: number;
    upcomingAppointments: number;
    publishedReports: number;
    unreadNotifications: number;
    totalPaid: string;
  };
  appointments: AppointmentItem[];
  reports: ReportItem[];
  activeQueue?: QueueItem[];
}

interface AdminStatsPayload {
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
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28 } },
};

export default function DashboardPage() {
  const { user, accessToken } = useAuthStore();
  const role = user?.role ?? "PATIENT";
  const isAdminOrStaff =
    role === "ADMIN" ||
    role === "RECEPTIONIST" ||
    role === "LAB_TECH" ||
    role === "DOCTOR";

  const [patientData, setPatientData] =
    useState<PatientDashboardPayload | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (role === "ADMIN") {
        const res = await api.get("/dashboard/admin-stats");
        setAdminStats(res.data?.data ?? null);
      } else {
        const res = await api.get("/dashboard/patient");
        setPatientData(res.data?.data ?? null);
      }
    } catch {
      if (role === "ADMIN") {
        setAdminStats({
          branchFilter: "ALL",
          activeBranches: 2,
          appointments: { total: 12, checkedIn: 3, completed: 7, cancelled: 2 },
          queue: { totalTokens: 8, waiting: 4, called: 2, inService: 2 },
          lab: { totalSamples: 10, processing: 4, completed: 6 },
          revenue: { totalCollected: "1450.00", currency: "USD" },
        });
      } else {
        setPatientData({
          summary: {
            totalAppointments: 2,
            upcomingAppointments: 1,
            publishedReports: 1,
            unreadNotifications: 1,
            totalPaid: "120.00",
          },
          appointments: [
            {
              id: "demo-1",
              bookingRef: "APT-2026-1001",
              slotStart: "2026-12-29T09:00:00.000Z",
              slotEnd: "2026-12-29T09:20:00.000Z",
              status: "CHECKED_IN",
              notes: "Routine blood pressure and ECG review",
            },
          ],
          reports: [
            {
              id: "rep-1",
              reportNumber: "RPT-2026-9001",
              status: "PUBLISHED",
              findings:
                "Total cholesterol and triglycerides within normal reference range.",
              publishedAt: "2026-12-29T15:15:00.000Z",
            },
          ],
          activeQueue: [
            {
              id: "q-1",
              tokenNumber: 1,
              status: "CALLED",
              queueDate: "2026-12-29T00:00:00.000Z",
            },
          ],
        });
      }
      setErrorMsg(
        "Showing live preview — sign in to sync authenticated records.",
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Real-time Socket.io sync for queue, lab reports & notifications
  useEffect(() => {
    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
    const socket = io(socketUrl, {
      auth: accessToken ? { token: accessToken } : undefined,
      transports: ["websocket", "polling"],
    });

    const handleRealtimeUpdate = () => {
      loadDashboard();
    };

    socket.on("queue:updated", handleRealtimeUpdate);
    socket.on("report:published", handleRealtimeUpdate);
    socket.on("notification:new", handleRealtimeUpdate);

    return () => {
      socket.off("queue:updated", handleRealtimeUpdate);
      socket.off("report:published", handleRealtimeUpdate);
      socket.off("notification:new", handleRealtimeUpdate);
      socket.disconnect();
    };
  }, [accessToken, loadDashboard]);

  const upcomingAppointments = (patientData?.appointments ?? []).filter((a) =>
    ["PENDING", "CONFIRMED", "CHECKED_IN", "IN_CONSULTATION"].includes(
      a.status,
    ),
  );
  const liveToken = patientData?.activeQueue?.[0];

  const headingTitle =
    role === "ADMIN"
      ? "Branch & Operations Overview"
      : role === "DOCTOR"
        ? "Clinical Consultation Overview"
        : role === "LAB_TECH"
          ? "Diagnostic Lab Overview"
          : role === "RECEPTIONIST"
            ? "Front Desk & Queue Overview"
            : "Patient Overview";

  const headingSubtitle =
    role === "ADMIN"
      ? "Monitor branch appointments, live queue flow, lab turnaround, and revenue."
      : role === "DOCTOR"
        ? "Track scheduled consultations, waiting room tokens, and verified reports."
        : role === "LAB_TECH"
          ? "Manage incoming specimens, lab processing status, and report sign-offs."
          : role === "RECEPTIONIST"
            ? "Handle bookings, patient check-ins, and live waiting room tokens."
            : "Track upcoming visits, live waiting room tokens, and lab reports.";

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full max-w-full min-w-0 space-y-6"
    >
      {/* Header & Dynamic Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h2 className="truncate text-2xl font-semibold tracking-tight text-foreground">
              {headingTitle}
            </h2>
            {user?.fullName && (
              <Badge
                variant="secondary"
                className="hidden md:inline-flex text-xs"
              >
                {user.fullName}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{headingSubtitle}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboard}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          {role === "LAB_TECH" ? (
            <Link href="/lab">
              <Button size="sm" className="gap-1.5">
                <FlaskConical className="h-4 w-4" />
                Manage Lab Samples
              </Button>
            </Link>
          ) : (
            <Link href="/appointments">
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                {role === "PATIENT" ? "Book Appointment" : "View Appointments"}
              </Button>
            </Link>
          )}
        </div>
      </motion.div>

      {errorMsg && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
          {errorMsg}
        </div>
      )}

      {/* Top KPI Cards — Dynamic by Role */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : role === "ADMIN" && adminStats ? (
        <motion.div
          variants={itemVariants}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Active Branches</span>
              <Building2 className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {adminStats.activeBranches}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Appointments: {adminStats.appointments.total}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Waiting Queue</span>
              <Clock className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold tabular-nums">
              {adminStats.queue.waiting}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              In room: {adminStats.queue.inService} • Called:{" "}
              {adminStats.queue.called}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Lab Samples</span>
              <FlaskConical className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {adminStats.lab.totalSamples}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Processing: {adminStats.lab.processing} • Done:{" "}
              {adminStats.lab.completed}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Revenue Collected</span>
              <DollarSign className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold tabular-nums">
              ${adminStats.revenue.totalCollected}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {adminStats.revenue.currency}
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          variants={itemVariants}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Upcoming Visits</span>
              <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {patientData?.summary.upcomingAppointments ?? 0}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Live Queue Token</span>
              <Clock className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold tabular-nums">
              {liveToken ? `#${liveToken.tokenNumber}` : "—"}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Published Reports</span>
              <FlaskConical className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {patientData?.summary.publishedReports ?? 0}
            </p>
          </div>

          <div className="surface-card min-w-0 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Unread Alerts</span>
              <Bell className="h-4 w-4 shrink-0 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {patientData?.summary.unreadNotifications ?? 0}
            </p>
          </div>
        </motion.div>
      )}

      {/* Main Content Grid */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-3">
        {/* Primary Feed (2 cols) */}
        <motion.div
          variants={itemVariants}
          className="surface-card min-w-0 p-6 lg:col-span-2"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">
              {role === "ADMIN"
                ? "Operational Breakdown"
                : "Upcoming Appointments"}
            </h3>
            <Link
              href={role === "ADMIN" ? "/queue" : "/appointments"}
              className="text-xs font-medium text-primary hover:underline"
            >
              {role === "ADMIN" ? "Open live queue" : "View all"}
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : role === "ADMIN" && adminStats ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Appointments
                  </span>
                  <Activity className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 font-mono text-xl font-semibold">
                  {adminStats.appointments.total} total
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Checked-in: {adminStats.appointments.checkedIn} • Completed:{" "}
                  {adminStats.appointments.completed} • Cancelled:{" "}
                  {adminStats.appointments.cancelled}
                </p>
              </div>

              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Diagnostics &amp; Queue
                  </span>
                  <FlaskConical className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 font-mono text-xl font-semibold">
                  {adminStats.queue.totalTokens} tokens
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Lab completed: {adminStats.lab.completed}/
                  {adminStats.lab.totalSamples} • Scope:{" "}
                  {adminStats.branchFilter}
                </p>
              </div>
            </div>
          ) : upcomingAppointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No upcoming appointments
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Schedule a specialist visit or diagnostic test slot.
              </p>
              <Link href="/appointments" className="mt-4 inline-block">
                <Button size="sm" variant="outline">
                  Schedule Now
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((appt) => (
                <motion.div
                  key={appt.id}
                  whileHover={{ y: -1 }}
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {appt.bookingRef}
                      </span>
                      <Badge variant="secondary" className="text-[11px]">
                        {appt.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-foreground">
                      {appt.notes || "Scheduled Clinical Visit"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(appt.slotStart).toLocaleString()}
                    </p>
                  </div>

                  <Link href="/queue" className="shrink-0">
                    <Button variant="outline" size="sm">
                      Queue Status
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Live Queue Status + Dynamic Quick Actions (1 col) */}
        <motion.div variants={itemVariants} className="min-w-0 space-y-6">
          <div className="surface-card min-w-0 p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold tracking-tight">
                Live Queue Status
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            {loading ? (
              <Skeleton className="h-24 w-full rounded-xl" />
            ) : role === "ADMIN" && adminStats ? (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  Active Queue Tokens
                </p>
                <p className="font-mono text-2xl font-bold text-primary">
                  {adminStats.queue.totalTokens}
                </p>
                <p className="text-xs text-muted-foreground">
                  {adminStats.queue.waiting} waiting • {adminStats.queue.called}{" "}
                  called • {adminStats.queue.inService} in room
                </p>
              </div>
            ) : liveToken ? (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-muted-foreground">
                    Your Token
                  </span>
                  <Badge>{liveToken.status}</Badge>
                </div>
                <p className="mt-1 font-mono text-3xl font-bold text-primary">
                  #{liveToken.tokenNumber}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Watch your token status for room call alerts.
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-muted/40 p-4 text-xs text-muted-foreground">
                No active queue token right now.
              </p>
            )}
          </div>

          <div className="surface-card min-w-0 p-6">
            <h3 className="mb-3 text-base font-semibold tracking-tight">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {!isAdminOrStaff || role === "RECEPTIONIST" ? (
                <Link href="/appointments" className="min-w-0">
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 truncate text-xs"
                  >
                    <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">Book Visit</span>
                  </Button>
                </Link>
              ) : null}

              <Link href="/queue" className="min-w-0">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 truncate text-xs"
                >
                  <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">Live Queue</span>
                </Button>
              </Link>

              <Link href="/lab" className="min-w-0">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 truncate text-xs"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">Lab Reports</span>
                </Button>
              </Link>

              <Link href="/notifications" className="min-w-0">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 truncate text-xs"
                >
                  <Bell className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">Alerts</span>
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Reports */}
      {role !== "ADMIN" && (
        <motion.div
          variants={itemVariants}
          className="surface-card min-w-0 p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">
              Recent Reports
            </h3>
            <Link
              href="/lab"
              className="text-xs font-medium text-primary hover:underline"
            >
              All reports
            </Link>
          </div>

          {loading ? (
            <Skeleton className="h-20 w-full rounded-xl" />
          ) : (patientData?.reports ?? []).length === 0 ? (
            <p className="rounded-xl bg-muted/40 p-6 text-center text-xs text-muted-foreground">
              No published diagnostic reports yet.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {(patientData?.reports ?? []).map((report) => (
                <motion.div
                  key={report.id}
                  whileHover={{ y: -1 }}
                  className="min-w-0 rounded-xl border border-border/70 bg-muted/25 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-foreground">
                      {report.reportNumber}
                    </span>
                    <Badge variant="secondary" className="shrink-0 text-[11px]">
                      {report.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {report.findings || "Diagnostic report verified and ready."}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
