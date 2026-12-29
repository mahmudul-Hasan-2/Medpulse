"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  Stethoscope,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

interface DoctorProfile {
  id: string;
  userId: string;
  branchId: string;
  specialtyId: string;
  licenseNumber: string;
  consultationFee: string | number;
  slotMinutes: number;
  bio?: string | null;
  isAvailable: boolean;
}

interface SlotItem {
  start: string;
  end: string;
  available: boolean;
}

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(
    null,
  );
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    async function loadDoctors() {
      setLoading(true);
      try {
        const res = await api.get("/doctors");
        const list = (res.data?.data ?? []) as DoctorProfile[];
        setDoctors(list);
        if (list[0]) setSelectedDoctor(list[0]);
      } catch {
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    }
    loadDoctors();
  }, []);

  useEffect(() => {
    if (!selectedDoctor) return;
    const doctorId = selectedDoctor.id;
    async function loadSlots() {
      setSlotsLoading(true);
      try {
        const res = await api.get(`/doctors/${doctorId}/slots`, {
          params: { date: selectedDate, startHour: 9, endHour: 17 },
        });
        setSlots(res.data?.data?.slots ?? []);
      } catch {
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    }
    loadSlots();
  }, [selectedDoctor, selectedDate]);

  const filteredDoctors = doctors.filter((doc) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.licenseNumber.toLowerCase().includes(q) ||
      (doc.bio ?? "").toLowerCase().includes(q)
    );
  });

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Doctors &amp; Availability
          </h2>
          <p className="text-sm text-muted-foreground">
            Browse specialists and pick an open consultation slot.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search specialty or bio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Doctor Cards List */}
        <div className="space-y-3 lg:col-span-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))
          ) : filteredDoctors.length === 0 ? (
            <div className="surface-card p-10 text-center">
              <Stethoscope className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No doctors found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try clearing your search or check back shortly.
              </p>
            </div>
          ) : (
            filteredDoctors.map((doc, idx) => {
              const isSelected = selectedDoctor?.id === doc.id;
              return (
                <motion.button
                  key={doc.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.25 }}
                  whileTap={{ scale: 0.995 }}
                  onClick={() => setSelectedDoctor(doc)}
                  className={`surface-card w-full p-5 text-left transition-all ${
                    isSelected
                      ? "border-primary/60 bg-primary/[0.03] ring-1 ring-primary/25"
                      : "hover:border-primary/30"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold tracking-tight">
                          Dr. #{doc.licenseNumber}
                        </span>
                        <Badge
                          variant={doc.isAvailable ? "default" : "secondary"}
                          className="text-[11px]"
                        >
                          {doc.isAvailable ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {doc.bio ||
                          "Consultant specialist providing clinical care."}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          {doc.slotMinutes} min slot
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          Branch linked
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:gap-2">
                      <span className="font-mono text-base font-semibold text-foreground">
                        ${Number(doc.consultationFee).toFixed(2)}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Selected
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })
          )}
        </div>

        {/* Availability Calendar Drawer / Card */}
        <div className="lg:col-span-2">
          <div className="surface-card sticky top-20 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">Availability Calendar</h3>
              </div>
              {selectedDoctor && (
                <Badge variant="outline" className="font-mono text-[10px]">
                  {selectedDoctor.slotMinutes}m
                </Badge>
              )}
            </div>

            <div className="mb-4 space-y-1.5">
              <label
                htmlFor="slot-date"
                className="text-xs font-medium text-muted-foreground"
              >
                Choose date
              </label>
              <Input
                id="slot-date"
                type="date"
                min={TODAY_ISO}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <AnimatePresence mode="wait">
              {!selectedDoctor ? (
                <motion.p
                  key="no-doc"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-muted/40 p-6 text-center text-xs text-muted-foreground"
                >
                  Select a doctor to inspect open slots.
                </motion.p>
              ) : slotsLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-3 gap-2"
                >
                  {Array.from({ length: 9 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 rounded-lg" />
                  ))}
                </motion.div>
              ) : slots.length === 0 ? (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl bg-muted/40 p-6 text-center text-xs text-muted-foreground"
                >
                  No slots published for this date.
                </motion.p>
              ) : (
                <motion.div
                  key={`${selectedDoctor.id}-${selectedDate}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                >
                  {slots.map((slot) => {
                    const href = `/appointments/book?branchId=${encodeURIComponent(
                      selectedDoctor.branchId,
                    )}&doctorId=${encodeURIComponent(
                      selectedDoctor.id,
                    )}&slotStart=${encodeURIComponent(
                      slot.start,
                    )}&slotEnd=${encodeURIComponent(slot.end)}`;

                    if (!slot.available) {
                      return (
                        <div
                          key={slot.start}
                          className="cursor-not-allowed rounded-lg border border-border/60 bg-muted/50 px-2 py-2.5 text-center font-mono text-xs text-muted-foreground line-through opacity-60"
                        >
                          {formatTime(slot.start)}
                        </div>
                      );
                    }

                    return (
                      <Link key={slot.start} href={href}>
                        <motion.div
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          className="rounded-lg border border-primary/25 bg-primary/5 px-2 py-2.5 text-center font-mono text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          {formatTime(slot.start)}
                        </motion.div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {selectedDoctor && (
              <Link
                href={`/appointments/book?branchId=${encodeURIComponent(
                  selectedDoctor.branchId,
                )}&doctorId=${encodeURIComponent(selectedDoctor.id)}`}
                className="mt-5 block"
              >
                <Button className="w-full gap-2">
                  Start Full Booking Flow
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
