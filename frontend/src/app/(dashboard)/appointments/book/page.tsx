"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
}

interface Doctor {
  id: string;
  branchId: string;
  serviceId?: string | null;
  licenseNumber: string;
  consultationFee: string | number;
  slotMinutes: number;
  bio?: string | null;
}

interface ServiceItem {
  id: string;
  name: string;
  code?: string;
  price?: string | number;
  branchId?: string | null;
  isActive?: boolean;
}

interface SlotItem {
  start: string;
  end: string;
  available: boolean;
}

const STEPS = [
  { id: 1, label: "Branch", icon: Building2 },
  { id: 2, label: "Doctor & Service", icon: Stethoscope },
  { id: 3, label: "Date & Slot", icon: Calendar },
  { id: 4, label: "Confirm", icon: CheckCircle2 },
];

function BookAppointmentContent() {
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);

  const [branchId, setBranchId] = useState(searchParams.get("branchId") ?? "");
  const [doctorId, setDoctorId] = useState(searchParams.get("doctorId") ?? "");
  const [serviceId, setServiceId] = useState(
    searchParams.get("serviceId") ?? "",
  );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slotStart, setSlotStart] = useState(
    searchParams.get("slotStart") ?? "",
  );
  const [slotEnd, setSlotEnd] = useState(searchParams.get("slotEnd") ?? "");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/branches")
      .then((res) => setBranches(res.data?.data ?? []))
      .catch(() => setBranches([]));

    api
      .get("/services")
      .then((res) => {
        const list: ServiceItem[] = Array.isArray(res.data?.data)
          ? res.data.data
          : [];
        const activeList = list.filter((s) => s.isActive !== false);
        setServices(activeList);
      })
      .catch(() => setServices([]));
  }, []);

  useEffect(() => {
    if (!branchId) {
      setDoctors([]);
      return;
    }
    api
      .get("/doctors", { params: { branchId } })
      .then((res) => setDoctors(res.data?.data ?? []))
      .catch(() => setDoctors([]));
  }, [branchId]);

  useEffect(() => {
    if (!doctorId || !date) {
      setSlots([]);
      return;
    }
    api
      .get(`/doctors/${doctorId}/slots`, { params: { date } })
      .then((res) => setSlots(res.data?.data?.slots ?? []))
      .catch(() => setSlots([]));
  }, [doctorId, date]);

  const branchServices = useMemo(
    () => services.filter((s) => !s.branchId || s.branchId === branchId),
    [services, branchId],
  );

  // Auto-select first available service for the branch if none is currently valid
  useEffect(() => {
    if (branchServices.length > 0 && !serviceId) {
      setServiceId(branchServices[0].id);
    }
  }, [branchServices, serviceId]);

  async function handleConfirmBooking() {
    setErrorMsg(null);

    const trimmedServiceId = serviceId.trim();
    if (!trimmedServiceId) {
      setErrorMsg("Please select an active service before confirming.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/appointments", {
        branchId,
        doctorId: doctorId || null,
        serviceId: trimmedServiceId,
        slotStart,
        slotEnd,
        notes: notes.trim() || null,
      });
      setBookingRef(res.data?.data?.bookingRef ?? "CONFIRMED");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Could not complete booking. Please try another slot.";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (bookingRef) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="surface-card mx-auto max-w-lg p-8 text-center"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Appointment Confirmed
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your slot is locked and reserved. Keep your booking reference handy
          for check-in.
        </p>
        <div className="mt-5 rounded-xl bg-muted/60 px-4 py-3 font-mono text-lg font-semibold text-primary">
          {bookingRef}
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/appointments">
            <Button className="w-full sm:w-auto">View My Appointments</Button>
          </Link>
          <Link href="/queue">
            <Button variant="outline" className="w-full sm:w-auto">
              Open Live Queue
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  const selectedBranch = branches.find((b) => b.id === branchId);
  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const selectedService = services.find((s) => s.id === serviceId);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Book an Appointment
        </h2>
        <p className="text-sm text-muted-foreground">
          Reserve a conflict-free consultation or diagnostic slot in four steps.
        </p>
      </div>

      {/* Progress Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => completed && setStep(s.id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors sm:flex-row sm:justify-center sm:gap-2 ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : completed
                    ? "border-primary/30 bg-card text-foreground"
                    : "border-border/70 bg-muted/30 text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="text-[11px] font-medium sm:text-xs">
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          {errorMsg}
        </div>
      )}

      {/* Animated Step Card */}
      <div className="surface-card overflow-hidden p-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h3 className="text-base font-semibold">1. Select Branch</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {branches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBranchId(b.id);
                      setDoctorId("");
                      setSlotStart("");
                      setSlotEnd("");
                    }}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      branchId === b.id
                        ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <p className="text-sm font-semibold">{b.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {b.city} • {b.code}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-base font-semibold">2. Choose Service</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {branchServices.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setServiceId(srv.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        serviceId === srv.id
                          ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {srv.name}
                        </span>
                        {srv.price !== undefined && (
                          <Badge
                            variant="secondary"
                            className="font-mono text-[11px]"
                          >
                            ${Number(srv.price).toFixed(2)}
                          </Badge>
                        )}
                      </div>
                      {srv.code && (
                        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                          {srv.code}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold">
                  Choose Doctor (optional for diagnostic lab)
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {doctors.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDoctorId(d.id);
                        if (d.serviceId) setServiceId(d.serviceId);
                      }}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        doctorId === d.id
                          ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          Dr. #{d.licenseNumber}
                        </span>
                        <Badge
                          variant="secondary"
                          className="font-mono text-[11px]"
                        >
                          ${Number(d.consultationFee).toFixed(2)}
                        </Badge>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                        {d.bio || "Specialist consultation"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="serviceId">Service ID</Label>
                <Input
                  id="serviceId"
                  placeholder="Select a service above or enter an active service ID"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h3 className="text-base font-semibold">
                3. Pick Date &amp; Slot
              </h3>
              <Input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="sm:max-w-xs"
              />
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((s) => {
                  const active = slotStart === s.start;
                  return (
                    <button
                      key={s.start}
                      type="button"
                      disabled={!s.available}
                      onClick={() => {
                        setSlotStart(s.start);
                        setSlotEnd(s.end);
                      }}
                      className={`rounded-lg border px-2 py-2.5 font-mono text-xs transition-colors ${
                        !s.available
                          ? "cursor-not-allowed bg-muted/50 text-muted-foreground line-through opacity-50"
                          : active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/50"
                      }`}
                    >
                      {new Date(s.start).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h3 className="text-base font-semibold">
                4. Review &amp; Confirm
              </h3>
              <div className="space-y-2 rounded-xl bg-muted/40 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Branch</span>
                  <span className="font-medium">
                    {selectedBranch?.name || branchId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">
                    {selectedService?.name || serviceId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Doctor</span>
                  <span className="font-medium">
                    {selectedDoctor
                      ? `Dr. #${selectedDoctor.licenseNumber}`
                      : "Diagnostic Lab"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Slot</span>
                  <span className="font-mono text-xs font-medium">
                    {slotStart
                      ? new Date(slotStart).toLocaleString()
                      : "Not selected"}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Visit Notes (optional)</Label>
                <Input
                  id="notes"
                  placeholder="Symptoms, fasting note, or reason for visit"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Controls */}
        <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1 || submitting}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {step < 4 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={
                (step === 1 && !branchId) ||
                (step === 2 && !serviceId.trim()) ||
                (step === 3 && (!slotStart || !slotEnd))
              }
              className="gap-1.5"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleConfirmBooking}
              disabled={submitting || !slotStart || !serviceId.trim()}
              className="gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Locking Slot...
                </>
              ) : (
                <>
                  Confirm Appointment
                  <CheckCircle2 className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl p-6 text-sm text-muted-foreground">
          Loading booking form...
        </div>
      }
    >
      <BookAppointmentContent />
    </Suspense>
  );
}
