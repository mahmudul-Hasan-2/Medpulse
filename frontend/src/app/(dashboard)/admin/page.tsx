"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  CalendarCheck,
  DollarSign,
  FlaskConical,
  RefreshCw,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

interface AdminStats {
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

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function AdminDashboardPage() {
  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [branchId, setBranchId] = useState<string>("");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/branches")
      .then((res) => setBranches(res.data?.data ?? []))
      .catch(() => setBranches([]));
  }, []);

  async function loadStats(selectedBranch: string) {
    setLoading(true);
    try {
      const res = await api.get("/dashboard/admin/stats", {
        params: selectedBranch ? { branchId: selectedBranch } : undefined,
      });
      setStats(res.data?.data ?? null);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats(branchId);
  }, [branchId]);

  const apptCompletionPct =
    stats && stats.appointments.total > 0
      ? Math.round(
          (stats.appointments.completed / stats.appointments.total) * 100,
        )
      : 0;

  const labCompletionPct =
    stats && stats.lab.totalSamples > 0
      ? Math.round((stats.lab.completed / stats.lab.totalSamples) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Admin Operations Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor branch throughput, lab completion, and collected revenue.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => loadStats(branchId)}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Animated KPI Cards */}
      {loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={cardVariant} className="surface-card p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Collected Revenue</span>
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              ${stats.revenue.totalCollected}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {stats.revenue.currency} •{" "}
              {stats.branchFilter === "ALL" ? "Network" : "Branch"}
            </p>
          </motion.div>

          <motion.div variants={cardVariant} className="surface-card p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Appointments</span>
              <CalendarCheck className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {stats.appointments.total}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {stats.appointments.completed} completed •{" "}
              {stats.appointments.checkedIn} checked in
            </p>
          </motion.div>

          <motion.div variants={cardVariant} className="surface-card p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Active Queue Tokens</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {stats.queue.totalTokens}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {stats.queue.waiting} waiting • {stats.queue.inService} in service
            </p>
          </motion.div>

          <motion.div variants={cardVariant} className="surface-card p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Active Branches</span>
              <Building2 className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {stats.activeBranches}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {stats.lab.totalSamples} lab samples tracked
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* Branch Performance & Revenue Overview */}
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card space-y-5 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold tracking-tight">
                Branch Performance
              </h3>
              <Badge variant="secondary">Live Snapshot</Badge>
            </div>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium">
                    Appointment Completion Rate
                  </span>
                  <span className="font-mono text-muted-foreground">
                    {apptCompletionPct}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${apptCompletionPct}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium">Lab Turnaround Completion</span>
                  <span className="font-mono text-muted-foreground">
                    {labCompletionPct}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${labCompletionPct}%` }}
                    transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="surface-card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold tracking-tight">
                Revenue &amp; Lab Breakdown
              </h3>
              <FlaskConical className="h-4 w-4 text-primary" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-muted-foreground">Total Collected</p>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  ${stats.revenue.totalCollected}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-muted-foreground">Samples Processing</p>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  {stats.lab.processing}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-muted-foreground">Cancelled Visits</p>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  {stats.appointments.cancelled}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-muted-foreground">Completed Reports</p>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  {stats.lab.completed}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
