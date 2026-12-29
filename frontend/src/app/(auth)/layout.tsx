"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ShieldCheck, FlaskConical, Clock } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Brand & Clinical Value Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-gradient-to-br from-teal-950 via-slate-900 to-slate-950 p-10 text-slate-50 lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />

        <Link href="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-semibold tracking-tight">
              MedPulse
            </span>
            <p className="text-xs text-slate-400">
              Diagnostic &amp; Clinic SaaS
            </p>
          </div>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative z-10 max-w-md space-y-6"
        >
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Calm, synchronized care across every branch and lab.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Coordinate slot-locked appointments, real-time waiting room tokens,
            specimen tracking, and verified diagnostic reports from one unified
            workspace.
          </p>

          <div className="space-y-3 pt-2 text-sm text-slate-200">
            <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
              <Clock className="h-4 w-4 shrink-0 text-teal-400" />
              <span>Live token queue updates with zero double-booking</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
              <FlaskConical className="h-4 w-4 shrink-0 text-teal-400" />
              <span>
                End-to-end sample chain of custody &amp; report sign-off
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" />
              <span>
                Role-based access for Patients, Doctors, Lab Techs &amp; Admins
              </span>
            </div>
          </div>
        </motion.div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span>Careflow Multi-Branch Health Network</span>
          <span>v1.0</span>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-col justify-between bg-background p-6 sm:p-10">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              MedPulse
            </span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto my-auto w-full max-w-md py-8"
        >
          {children}
        </motion.div>

        <p className="text-center text-xs text-muted-foreground">
          Protected by JWT role-based access control &amp; audit logging.
        </p>
      </div>
    </div>
  );
}
