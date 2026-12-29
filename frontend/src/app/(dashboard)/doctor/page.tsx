"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  PhoneCall,
  RefreshCw,
  Save,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useSocketConnection } from "@/lib/socket";

interface Appointment {
  id: string;
  bookingRef: string;
  branchId: string;
  doctorId?: string | null;
  slotStart: string;
  slotEnd: string;
  status: string;
  notes?: string | null;
}

interface QueueEntry {
  id: string;
  branchId: string;
  appointmentId: string;
  tokenNumber: number;
  status: "WAITING" | "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED";
  calledAt?: string | null;
}

export default function DoctorDashboardPage() {
  const { socket, connected } = useSocketConnection();

  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [branchId, setBranchId] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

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

  const loadData = useCallback(async (targetBranchId: string) => {
    if (!targetBranchId) return;
    setLoading(true);
    try {
      const [apptRes, queueRes] = await Promise.all([
        api.get("/appointments", { params: { branchId: targetBranchId } }),
        api.get(`/queue/branch/${targetBranchId}`),
      ]);
      const apptList = (apptRes.data?.data ?? []) as Appointment[];
      setAppointments(apptList);
      setQueue((queueRes.data?.data ?? []) as QueueEntry[]);
      setSelectedAppt((prev) => {
        if (prev) return prev;
        const first = apptList[0] ?? null;
        if (first) {
          setNoteDraft(first.notes ?? "");
        }
        return first;
      });
    } catch {
      setAppointments([]);
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (branchId) {
      void loadData(branchId);
    }
  }, [branchId, loadData]);

  useEffect(() => {
    if (!socket || !branchId) return;
    socket.emit("join:branch-queue", branchId);

    const onQueueUpdate = (updated: QueueEntry) => {
      if (updated.branchId !== branchId) return;
      setQueue((prev) => {
        const exists = prev.some((q) => q.id === updated.id);
        const next = exists
          ? prev.map((q) => (q.id === updated.id ? updated : q))
          : [...prev, updated];
        return next.sort((a, b) => a.tokenNumber - b.tokenNumber);
      });
    };

    socket.on("queue:token-created", onQueueUpdate);
    socket.on("queue:status-updated", onQueueUpdate);

    return () => {
      socket.emit("leave:branch-queue", branchId);
      socket.off("queue:token-created", onQueueUpdate);
      socket.off("queue:status-updated", onQueueUpdate);
    };
  }, [socket, branchId]);

  const waitingNext = useMemo(
    () => queue.find((q) => q.status === "WAITING") ?? null,
    [queue],
  );
  const currentPatient = useMemo(
    () =>
      queue.find((q) => q.status === "IN_SERVICE") ??
      queue.find((q) => q.status === "CALLED") ??
      null,
    [queue],
  );

  async function handleCallNext() {
    if (!waitingNext) return;
    setActionId(waitingNext.id);
    try {
      const res = await api.patch(`/queue/${waitingNext.id}/status`, {
        status: "CALLED",
      });
      const updated = res.data?.data as QueueEntry;
      if (updated) {
        setQueue((prev) =>
          prev.map((q) => (q.id === updated.id ? updated : q)),
        );
      }
    } finally {
      setActionId(null);
    }
  }

  async function handleStartOrComplete(
    queueEntry: QueueEntry,
    status: "IN_SERVICE" | "COMPLETED",
  ) {
    setActionId(queueEntry.id);
    try {
      const res = await api.patch(`/queue/${queueEntry.id}/status`, { status });
      const updated = res.data?.data as QueueEntry;
      if (updated) {
        setQueue((prev) =>
          prev.map((q) => (q.id === updated.id ? updated : q)),
        );
      }
      if (status === "COMPLETED") {
        setAppointments((prev) =>
          prev.map((a) =>
            a.id === queueEntry.appointmentId
              ? { ...a, status: "COMPLETED" }
              : a,
          ),
        );
      }
    } finally {
      setActionId(null);
    }
  }

  async function handleSaveNote() {
    if (!selectedAppt) return;
    setSavingNote(true);
    try {
      await api.patch(`/appointments/${selectedAppt.id}/status`, {
        status: selectedAppt.status,
        notes: noteDraft,
      });
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === selectedAppt.id ? { ...a, notes: noteDraft } : a,
        ),
      );
      setSelectedAppt((prev) => (prev ? { ...prev, notes: noteDraft } : null));
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Doctor Consultation Desk
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage today&apos;s appointments, call the next token, and save
            notes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {branches.length > 0 && (
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium"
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
            onClick={() => void loadData(branchId)}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Sync
          </Button>
          <span
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${
              connected
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {connected ? "Live Queue" : "Offline"}
          </span>
        </div>
      </div>

      {/* Active Consultation Control Strip */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          layout
          className="surface-card flex flex-col justify-between gap-4 border-primary/25 bg-primary/[0.04] p-6 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Currently Calling / In Room
            </p>
            <p className="mt-1 font-mono text-3xl font-bold text-primary">
              {currentPatient ? `Token #${currentPatient.tokenNumber}` : "Idle"}
            </p>
            {currentPatient && (
              <Badge className="mt-2 text-[11px]">
                {currentPatient.status}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {currentPatient && currentPatient.status === "CALLED" && (
              <Button
                size="sm"
                variant="outline"
                disabled={actionId === currentPatient.id}
                onClick={() =>
                  handleStartOrComplete(currentPatient, "IN_SERVICE")
                }
                className="gap-1.5"
              >
                <UserCheck className="h-4 w-4" />
                Start Visit
              </Button>
            )}
            {currentPatient && (
              <Button
                size="sm"
                disabled={actionId === currentPatient.id}
                onClick={() =>
                  handleStartOrComplete(currentPatient, "COMPLETED")
                }
                className="gap-1.5"
              >
                {actionId === currentPatient.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Mark Complete
              </Button>
            )}
          </div>
        </motion.div>

        <div className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Next Waiting Patient
            </p>
            <p className="mt-1 font-mono text-3xl font-bold">
              {waitingNext
                ? `Token #${waitingNext.tokenNumber}`
                : "Queue Clear"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {queue.filter((q) => q.status === "WAITING").length} waiting in
              lobby
            </p>
          </div>

          <Button
            onClick={handleCallNext}
            disabled={!waitingNext || actionId === waitingNext?.id}
            className="gap-2"
          >
            {actionId === waitingNext?.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PhoneCall className="h-4 w-4" />
            )}
            Call Next Patient
          </Button>
        </div>
      </div>

      {/* Appointments + Notes Split */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Appointments */}
        <div className="surface-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-semibold">
              <Stethoscope className="h-4 w-4 text-primary" />
              Today&apos;s Appointments
            </h3>
            <Badge variant="secondary">{appointments.length}</Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <p className="rounded-xl bg-muted/40 p-8 text-center text-xs text-muted-foreground">
              No appointments scheduled for this branch today.
            </p>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence>
                {appointments.map((appt) => {
                  const active = selectedAppt?.id === appt.id;
                  return (
                    <motion.button
                      key={appt.id}
                      type="button"
                      layout
                      onClick={() => {
                        setSelectedAppt(appt);
                        setNoteDraft(appt.notes ?? "");
                      }}
                      className={`flex w-full flex-col justify-between gap-2 rounded-xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                        active
                          ? "border-primary bg-primary/[0.04] ring-1 ring-primary/20"
                          : "border-border/70 bg-muted/20 hover:border-primary/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {appt.bookingRef}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            {appt.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                          {appt.notes || "No clinical notes added yet."}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(appt.slotStart).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Clinical Notes Panel */}
        <div className="surface-card flex flex-col p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold">
            <FileText className="h-4 w-4 text-primary" />
            Consultation Notes
          </h3>

          {!selectedAppt ? (
            <p className="rounded-xl bg-muted/40 p-6 text-center text-xs text-muted-foreground">
              Select an appointment to write or update clinical notes.
            </p>
          ) : (
            <div className="flex flex-1 flex-col gap-3">
              <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs">
                <span className="text-muted-foreground">Editing: </span>
                <span className="font-mono font-semibold text-foreground">
                  {selectedAppt.bookingRef}
                </span>
              </div>

              <textarea
                rows={8}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write observations, symptoms, vitals, or follow-up instructions..."
                className="w-full flex-1 resize-none rounded-xl border border-input bg-background p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
              />

              <Button
                onClick={handleSaveNote}
                disabled={savingNote}
                className="w-full gap-2"
              >
                {savingNote ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Notes
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
