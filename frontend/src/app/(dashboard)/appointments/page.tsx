"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarCheck, Clock, Plus, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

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

type FilterTab = "ALL" | "UPCOMING" | "COMPLETED" | "CANCELLED";

const TABS: { key: FilterTab; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "UPCOMING", label: "Upcoming" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function loadAppointments() {
    setLoading(true);
    try {
      const res = await api.get("/appointments");
      setAppointments(res.data?.data ?? []);
    } catch {
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(id: string) {
    setCancellingId(id);
    try {
      await api.patch(`/appointments/${id}/status`, { status: "CANCELLED" });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "CANCELLED" } : a)),
      );
    } finally {
      setCancellingId(null);
    }
  }

  const filtered = appointments.filter((a) => {
    if (activeTab === "ALL") return true;
    if (activeTab === "UPCOMING") {
      return ["PENDING", "CONFIRMED", "CHECKED_IN", "IN_CONSULTATION"].includes(
        a.status,
      );
    }
    return a.status === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            My Appointments
          </h2>
          <p className="text-sm text-muted-foreground">
            Review scheduled visits, join the live queue, or reschedule.
          </p>
        </div>

        <Link href="/appointments/book">
          <Button className="w-full gap-1.5 sm:w-auto">
            <Plus className="h-4 w-4" />
            Book Appointment
          </Button>
        </Link>
      </div>

      {/* Animated Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="appt-filter-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-primary"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Appointment List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card p-10 text-center">
          <CalendarCheck className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-medium">No appointments here</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Book a consultation or switch filters to see past visits.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((appt) => {
              const canCancel = ["PENDING", "CONFIRMED"].includes(appt.status);
              return (
                <motion.div
                  key={appt.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="surface-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {appt.bookingRef}
                      </span>
                      <Badge
                        variant={
                          appt.status === "CANCELLED"
                            ? "destructive"
                            : appt.status === "COMPLETED"
                              ? "secondary"
                              : "default"
                        }
                        className="text-[11px]"
                      >
                        {appt.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {appt.notes || "Scheduled Healthcare Visit"}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(appt.slotStart).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href="/queue">
                      <Button variant="outline" size="sm">
                        Live Queue
                      </Button>
                    </Link>
                    {canCancel && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={cancellingId === appt.id}
                        onClick={() => handleCancel(appt.id)}
                        className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {cancellingId === appt.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Cancel
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
