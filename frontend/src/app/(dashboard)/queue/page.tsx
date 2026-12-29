"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Users, Activity, Radio, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useSocketConnection } from "@/lib/socket";

interface QueueEntry {
  id: string;
  branchId: string;
  appointmentId: string;
  doctorId?: string | null;
  tokenNumber: number;
  status: "WAITING" | "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED";
  queueDate: string;
  calledAt?: string | null;
}

const AVERAGE_MINUTES_PER_PATIENT = 15;

export default function LiveQueuePage() {
  const { socket, connected } = useSocketConnection();

  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [branchId, setBranchId] = useState("");
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [myTokenNumber, setMyTokenNumber] = useState<number | null>(null);

  useEffect(() => {
    api
      .get("/branches")
      .then((res) => {
        const list = res.data?.data ?? [];
        setBranches(list);
        if (list[0]) setBranchId(list[0].id);
      })
      .catch(() => setBranches([]));
  }, []);

  const fetchQueue = useCallback(async (targetBranchId: string) => {
    if (!targetBranchId) return;
    setLoading(true);
    try {
      const res = await api.get(`/queue/branch/${targetBranchId}`);
      const items = (res.data?.data ?? []) as QueueEntry[];
      setQueue(items);
      setMyTokenNumber((prev) =>
        prev === null && items[0] ? items[0].tokenNumber : prev,
      );
    } catch {
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!branchId) return;
    void fetchQueue(branchId);
  }, [branchId, fetchQueue]);

  // Real-time Socket.io subscription
  useEffect(() => {
    if (!socket || !branchId) return;

    socket.emit("join:branch-queue", branchId);

    const handleTokenCreated = (entry: QueueEntry) => {
      if (entry.branchId !== branchId) return;
      setQueue((prev) => {
        if (prev.some((q) => q.id === entry.id)) return prev;
        return [...prev, entry].sort((a, b) => a.tokenNumber - b.tokenNumber);
      });
    };

    const handleStatusUpdated = (updated: QueueEntry) => {
      if (updated.branchId !== branchId) return;
      setQueue((prev) =>
        prev
          .map((q) => (q.id === updated.id ? updated : q))
          .sort((a, b) => a.tokenNumber - b.tokenNumber),
      );
    };

    socket.on("queue:token-created", handleTokenCreated);
    socket.on("queue:status-updated", handleStatusUpdated);

    return () => {
      socket.emit("leave:branch-queue", branchId);
      socket.off("queue:token-created", handleTokenCreated);
      socket.off("queue:status-updated", handleStatusUpdated);
    };
  }, [socket, branchId]);

  const currentToken = useMemo(() => {
    return (
      queue.find((q) => q.status === "IN_SERVICE") ||
      queue.find((q) => q.status === "CALLED") ||
      null
    );
  }, [queue]);

  const waitingList = useMemo(
    () => queue.filter((q) => q.status === "WAITING"),
    [queue],
  );

  const patientsAhead = useMemo(() => {
    if (myTokenNumber === null) return waitingList.length;
    return waitingList.filter((q) => q.tokenNumber < myTokenNumber).length;
  }, [waitingList, myTokenNumber]);

  const estimatedWaitMinutes = patientsAhead * AVERAGE_MINUTES_PER_PATIENT;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-semibold tracking-tight">
              Live Queue
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                connected
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              {connected ? "Connected" : "Reconnecting"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Real-time token board synced automatically across the waiting room.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {branches.length > 0 && (
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchQueue(branchId)}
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

      {/* Live Highlight Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          layout
          className="surface-card relative overflow-hidden border-primary/25 bg-primary/[0.04] p-6"
        >
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Current Token</span>
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={currentToken?.tokenNumber ?? "none"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-2 font-mono text-4xl font-bold text-primary"
            >
              {currentToken ? `#${currentToken.tokenNumber}` : "—"}
            </motion.p>
          </AnimatePresence>
          <p className="mt-2 text-xs text-muted-foreground">
            {currentToken
              ? `Status: ${currentToken.status}`
              : "No token called yet"}
          </p>
        </motion.div>

        <div className="surface-card p-6">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Patients Ahead</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-mono text-4xl font-bold tabular-nums">
            {patientsAhead}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {waitingList.length} total currently waiting
          </p>
        </div>

        <div className="surface-card p-6">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Estimated Wait</span>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-mono text-4xl font-bold tabular-nums">
            {estimatedWaitMinutes}
            <span className="ml-1 text-base font-normal text-muted-foreground">
              min
            </span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            ~{AVERAGE_MINUTES_PER_PATIENT} min per consultation
          </p>
        </div>
      </div>

      {/* Queue Token Feed */}
      <div className="surface-card p-6">
        <h3 className="mb-4 text-base font-semibold tracking-tight">
          Queue Board
        </h3>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : queue.length === 0 ? (
          <p className="rounded-xl bg-muted/40 p-8 text-center text-xs text-muted-foreground">
            Queue is currently empty for this branch.
          </p>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence>
              {queue.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-center justify-between rounded-xl border p-4 ${
                    item.status === "CALLED" || item.status === "IN_SERVICE"
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/70 bg-muted/20"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-card font-mono text-sm font-bold text-foreground shadow-sm ring-1 ring-border">
                      #{item.tokenNumber}
                    </span>
                    <div>
                      <p className="text-sm font-medium">
                        Token #{item.tokenNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.calledAt
                          ? `Called at ${new Date(
                              item.calledAt,
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : "Waiting in lobby"}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant={
                      item.status === "CALLED" || item.status === "IN_SERVICE"
                        ? "default"
                        : "secondary"
                    }
                    className="text-[11px]"
                  >
                    {item.status.replace("_", " ")}
                  </Badge>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
