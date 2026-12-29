"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Microscope,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth-store";

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Conflict-Free Slot Booking",
    description:
      "Book specialist consultations or diagnostic panels with real-time slot locking that prevents double bookings.",
  },
  {
    icon: Clock,
    title: "Live Waiting Room Queue",
    description:
      "Track your token number in real time from check-in to consultation room call without sitting in the dark.",
  },
  {
    icon: FileCheck2,
    title: "Verified Lab Reports",
    description:
      "Receive instant alerts when lab technicians complete processing and doctors publish verified results.",
  },
  {
    icon: ShieldCheck,
    title: "Connected Multi-Branch Care",
    description:
      "Access appointments, invoices, and diagnostic history seamlessly across clinic and lab branches.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Choose Branch, Doctor & Slot",
    description:
      "Select a clinic branch, specialist or diagnostic panel, and an open time slot with instant availability lock.",
  },
  {
    step: "02",
    title: "Check In & Track Live Token",
    description:
      "Get issued a queue token on arrival and monitor waiting room progress live as rooms are called.",
  },
  {
    step: "03",
    title: "Review Verified Diagnostics",
    description:
      "Follow specimen progress from collection to physician verification and view published reports in one place.",
  },
];

const ROLE_HIGHLIGHTS = [
  {
    icon: Users,
    role: "Patients",
    summary:
      "Book visits, watch live queue tokens, check payment status, and download verified reports.",
  },
  {
    icon: Stethoscope,
    role: "Doctors",
    summary:
      "Manage consultation availability, review patient context, and sign off on diagnostic findings.",
  },
  {
    icon: Microscope,
    role: "Lab Technicians & Reception",
    summary:
      "Issue queue tokens, record specimen status updates, upload test results, and log branch payments.",
  },
  {
    icon: Building2,
    role: "Administrators",
    summary:
      "Oversee branch performance, appointment volumes, queue flow, and revenue metrics from one view.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { user, hydrate, logout } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const handleLogout = () => {
    logout();
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Dynamic Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              MedPulse
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a
              href="#features"
              className="hover:text-foreground transition-colors"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="hover:text-foreground transition-colors"
            >
              How It Works
            </a>
            <a
              href="#roles"
              className="hover:text-foreground transition-colors"
            >
              Care Teams
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <div className="hidden sm:flex flex-col items-end mr-1">
                  <span className="text-xs font-semibold leading-tight text-foreground">
                    {user.fullName}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {user.role}
                  </span>
                </div>
                <Link href="/dashboard">
                  <Button size="sm" className="gap-1.5">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="gap-1.5">
                    Get Started
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="mx-auto max-w-3xl text-center"
            >
              <Badge
                variant="secondary"
                className="mb-5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Modern Healthcare &amp; Diagnostic Platform
              </Badge>

              <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Appointments, live queues, and lab reports in one calm place.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                MedPulse connects patients, clinicians, and diagnostic labs with
                instant slot booking, live queue tokens, and timely test report
                notifications.
              </p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.35 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
              >
                {user ? (
                  <>
                    <Link href="/dashboard">
                      <Button size="lg" className="gap-2 px-6">
                        Open Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/appointments">
                      <Button size="lg" variant="outline" className="px-6">
                        Book an Appointment
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/register">
                      <Button size="lg" className="gap-2 px-6">
                        Create Patient Account
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/login">
                      <Button size="lg" variant="outline" className="px-6">
                        Sign In to Portal
                      </Button>
                    </Link>
                  </>
                )}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
        >
          <div className="mb-12 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Built for Clarity
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Every step of your visit, transparently synced
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Designed to reduce front-desk bottlenecks and keep patients
              informed at every stage of care.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ delay: idx * 0.06, duration: 0.35 }}
                  whileHover={{ y: -3 }}
                  className="surface-card flex flex-col justify-between p-6 transition-shadow"
                >
                  <div>
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="workflow"
          className="border-y border-border/60 bg-muted/25 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Streamlined Flow
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                From slot selection to verified results
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="surface-card rounded-xl border border-border/70 bg-card p-6"
                >
                  <span className="font-mono text-xs font-semibold text-primary">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Role Highlights Section */}
        <section
          id="roles"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Role-Based Workspaces
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Tailored tools for every member of the care team
              </h2>
            </div>
            <Link href={user ? "/dashboard" : "/login"}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                {user ? "Go to Workspace" : "Sign In to Continue"}
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="surface-card rounded-xl border border-border/70 p-6"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold">{item.role}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Full Multi-Column Footer */}
      <footer className="border-t border-border/70 bg-card/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Activity className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold">MedPulse</span>
              </Link>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Unified healthcare appointment booking, real-time waiting room
                queues, and diagnostic report management across clinic branches.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link href="/dashboard" className="hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/appointments" className="hover:text-foreground">
                    Appointments &amp; Slots
                  </Link>
                </li>
                <li>
                  <Link href="/queue" className="hover:text-foreground">
                    Live Waiting Queue
                  </Link>
                </li>
                <li>
                  <Link href="/lab" className="hover:text-foreground">
                    Lab &amp; Reports
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Account
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link href="/login" className="hover:text-foreground">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-foreground">
                    Create Account
                  </Link>
                </li>
                <li>
                  <a href="#features" className="hover:text-foreground">
                    Core Capabilities
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-foreground">
                    Patient Journey
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Operations
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li>Multi-branch clinic &amp; lab scheduling</li>
                <li>Real-time queue token notifications</li>
                <li>Role-based clinical &amp; lab portals</li>
                <li>Central &amp; Northside diagnostic hubs</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
            <span>
              © {new Date().getFullYear()} MedPulse Healthcare &amp; Diagnostic
              Center Management.
            </span>
            <span>Built with Next.js, Express, Prisma &amp; Socket.io</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
