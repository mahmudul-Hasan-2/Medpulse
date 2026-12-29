"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarPlus,
  ListOrdered,
  Loader2,
  UserPlus,
  CheckCircle2,
  Play,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

type TabKey = "QUEUE" | "WALK_IN" | "REGISTER";

interface QueueEntry {
  id: string;
  appointmentId: string;
  tokenNumber: number;
  status: "WAITING" | "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED";
}

export default function ReceptionistPanelPage() {
  const [tab, setTab] = useState<TabKey>("QUEUE");
  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  const [branchId, setBranchId] = useState("");
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Queue Check-In
  const [checkInApptId, setCheckInApptId] = useState("");
  const [busy, setBusy] = useState(false);

  // Walk-in Booking
  const [walkInPatientId, setWalkInPatientId] = useState("");
  const [walkInDoctorId, setWalkInDoctorId] = useState("");
  const [walkInServiceId, setWalkInServiceId] = useState("");
  const [walkInNotes, setWalkInNotes] = useState("");

  // Patient Registration
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("Patient@123");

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

  async function refreshQueue(id: string) {
    if (!id) return;
    try {
      const res = await api.get(`/queue/branch/${id}`);
      setQueue(res.data?.data ?? []);
    } catch {
      setQueue([]);
    }
  }

  useEffect(() => {
    if (branchId) refreshQueue(branchId);
  }, [branchId]);

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!checkInApptId.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await api.post("/queue/check-in", {
        appointmentId: checkInApptId.trim(),
      });
      setFeedback(`Issued Token #${res.data?.data?.tokenNumber}`);
      setCheckInApptId("");
      await refreshQueue(branchId);
    } catch (err: unknown) {
      setFeedback(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Check-in failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleQueueStatus(
    id: string,
    status: "CALLED" | "IN_SERVICE" | "COMPLETED" | "SKIPPED",
  ) {
    await api.patch(`/queue/${id}/status`, { status });
    await refreshQueue(branchId);
  }

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const start = new Date();
      const end = new Date(start.getTime() + 20 * 60 * 1000);
      const res = await api.post("/appointments", {
        branchId,
        patientId: walkInPatientId.trim() || undefined,
        doctorId: walkInDoctorId.trim() || null,
        serviceId: walkInServiceId.trim(),
        slotStart: start.toISOString(),
        slotEnd: end.toISOString(),
        notes: walkInNotes.trim() || "Walk-in reception booking",
      });
      setFeedback(`Walk-in booked: ${res.data?.data?.bookingRef}`);
      setWalkInNotes("");
    } catch (err: unknown) {
      setFeedback(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Could not create walk-in appointment.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRegisterPatient(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await api.post("/auth/register", {
        fullName,
        email,
        phone: phone || undefined,
        password,
        role: "PATIENT",
      });
      setFeedback(
        `Registered ${res.data?.data?.user?.fullName} (ID: ${res.data?.data?.user?.id})`,
      );
      setFullName("");
      setEmail("");
      setPhone("");
    } catch (err: unknown) {
      setFeedback(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Registration failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Receptionist Front Desk
          </h2>
          <p className="text-sm text-muted-foreground">
            Register walk-in patients, create immediate bookings, and run the
            queue.
          </p>
        </div>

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
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "QUEUE", label: "Manage Queue", icon: ListOrdered },
            { key: "WALK_IN", label: "Walk-In Booking", icon: CalendarPlus },
            { key: "REGISTER", label: "Register Patient", icon: UserPlus },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key);
                setFeedback(null);
              }}
              className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? "text-primary-foreground"
                  : "bg-muted/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="reception-tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-primary"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-2.5 text-xs font-medium text-primary">
          {feedback}
        </div>
      )}

      <AnimatePresence mode="wait">
        {tab === "QUEUE" && (
          <motion.div
            key="queue"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-6 lg:grid-cols-3"
          >
            <form
              onSubmit={handleCheckIn}
              className="surface-card space-y-4 p-6"
            >
              <h3 className="text-base font-semibold">Check In Appointment</h3>
              <div className="space-y-1.5">
                <Label htmlFor="apptId">Appointment ID</Label>
                <Input
                  id="apptId"
                  required
                  placeholder="Paste appointment UUID"
                  value={checkInApptId}
                  onChange={(e) => setCheckInApptId(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full gap-2">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Issue Queue Token
              </Button>
            </form>

            <div className="surface-card space-y-3 p-6 lg:col-span-2">
              <h3 className="text-base font-semibold">Active Branch Tokens</h3>
              {queue.length === 0 ? (
                <p className="rounded-xl bg-muted/40 p-6 text-center text-xs text-muted-foreground">
                  No tokens issued yet for this branch.
                </p>
              ) : (
                queue.map((q) => (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-card font-mono text-sm font-bold ring-1 ring-border">
                        #{q.tokenNumber}
                      </span>
                      <Badge variant="secondary" className="text-[11px]">
                        {q.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQueueStatus(q.id, "CALLED")}
                        className="gap-1 text-xs"
                      >
                        <Play className="h-3 w-3" /> Call
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQueueStatus(q.id, "SKIPPED")}
                        className="gap-1 text-xs"
                      >
                        <SkipForward className="h-3 w-3" /> Skip
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleQueueStatus(q.id, "COMPLETED")}
                        className="gap-1 text-xs"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Done
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {tab === "WALK_IN" && (
          <motion.form
            key="walk-in"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleWalkInSubmit}
            className="surface-card max-w-xl space-y-4 p-6"
          >
            <h3 className="text-base font-semibold">
              Create Walk-In Appointment
            </h3>
            <div className="space-y-1.5">
              <Label>Patient User ID</Label>
              <Input
                required
                placeholder="Patient UUID"
                value={walkInPatientId}
                onChange={(e) => setWalkInPatientId(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Doctor Profile ID (optional)</Label>
                <Input
                  placeholder="Doctor UUID"
                  value={walkInDoctorId}
                  onChange={(e) => setWalkInDoctorId(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Service ID</Label>
                <Input
                  required
                  placeholder="Service UUID"
                  value={walkInServiceId}
                  onChange={(e) => setWalkInServiceId(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Visit Notes</Label>
              <Input
                placeholder="Walk-in consultation or test reason"
                value={walkInNotes}
                onChange={(e) => setWalkInNotes(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={busy} className="w-full gap-2">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Book Walk-In Slot
            </Button>
          </motion.form>
        )}

        {tab === "REGISTER" && (
          <motion.form
            key="register"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleRegisterPatient}
            className="surface-card max-w-xl space-y-4 p-6"
          >
            <h3 className="text-base font-semibold">
              Quick Patient Registration
            </h3>
            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input
                required
                placeholder="Samira Rahman"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  required
                  type="email"
                  placeholder="patient@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  placeholder="+1-312-555-0188"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Temporary Password</Label>
              <Input
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={busy} className="w-full gap-2">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Patient Record
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
