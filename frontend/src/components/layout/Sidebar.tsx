"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  LayoutDashboard,
  CalendarCheck,
  ListOrdered,
  FlaskConical,
  CreditCard,
  Building2,
  Stethoscope,
  Bell,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type UserRole =
  | "PATIENT"
  | "DOCTOR"
  | "RECEPTIONIST"
  | "LAB_TECH"
  | "ADMIN";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  roleLabels?: Partial<Record<UserRole, string>>;
}

interface RoleMeta {
  title: string;
  subtitle: string;
  badgeClass: string;
  defaultRoute: string;
}

const ROLE_META: Record<UserRole, RoleMeta> = {
  PATIENT: {
    title: "Patient Portal",
    subtitle: "Visits, queue tokens & reports",
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    defaultRoute: "/dashboard",
  },
  DOCTOR: {
    title: "Clinical Desk",
    subtitle: "Consultations & report sign-off",
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    defaultRoute: "/dashboard",
  },
  RECEPTIONIST: {
    title: "Front Desk",
    subtitle: "Check-ins, bookings & queue",
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    defaultRoute: "/queue",
  },
  LAB_TECH: {
    title: "Diagnostic Lab",
    subtitle: "Specimens & lab processing",
    badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    defaultRoute: "/lab",
  },
  ADMIN: {
    title: "Admin Operations",
    subtitle: "Branches, staff & analytics",
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    defaultRoute: "/dashboard",
  },
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "ADMIN"],
    roleLabels: {
      ADMIN: "Executive Overview",
      DOCTOR: "Clinic Overview",
      LAB_TECH: "Lab Overview",
      RECEPTIONIST: "Desk Overview",
      PATIENT: "My Overview",
    },
  },
  {
    label: "Appointments",
    href: "/appointments",
    icon: CalendarCheck,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"],
    roleLabels: {
      PATIENT: "My Appointments",
      DOCTOR: "My Consultations",
      RECEPTIONIST: "Booking & Check-In",
      ADMIN: "All Appointments",
    },
  },
  {
    label: "Live Queue",
    href: "/queue",
    icon: ListOrdered,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"],
    roleLabels: {
      PATIENT: "My Queue Token",
      DOCTOR: "Waiting Room",
      RECEPTIONIST: "Queue Control",
      ADMIN: "Branch Queues",
    },
  },
  {
    label: "Lab & Reports",
    href: "/lab",
    icon: FlaskConical,
    roles: ["PATIENT", "DOCTOR", "LAB_TECH", "ADMIN"],
    roleLabels: {
      PATIENT: "My Lab Reports",
      DOCTOR: "Verify Reports",
      LAB_TECH: "Sample & Lab Queue",
      ADMIN: "Diagnostic Lab",
    },
  },
  {
    label: "Payments",
    href: "/payments",
    icon: CreditCard,
    roles: ["PATIENT", "RECEPTIONIST", "ADMIN"],
    roleLabels: {
      PATIENT: "Invoices & Bills",
      RECEPTIONIST: "Collect Payment",
      ADMIN: "Revenue & Billing",
    },
  },
  {
    label: "Doctors & Slots",
    href: "/doctors",
    icon: Stethoscope,
    roles: ["PATIENT", "RECEPTIONIST", "DOCTOR", "ADMIN"],
    roleLabels: {
      DOCTOR: "My Schedule & Slots",
      ADMIN: "Doctors & Schedules",
    },
  },
  {
    label: "Branches",
    href: "/branches",
    icon: Building2,
    roles: ["ADMIN", "RECEPTIONIST"],
    roleLabels: {
      ADMIN: "Manage Branches",
      RECEPTIONIST: "Branch Directory",
    },
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "ADMIN"],
    roleLabels: {
      PATIENT: "Alerts & Updates",
    },
  },
];

interface SidebarProps {
  role?: UserRole;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  role = "PATIENT",
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const meta = ROLE_META[role] ?? ROLE_META.PATIENT;
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const content = (
    <aside className="flex h-full w-64 flex-col border-r border-border/80 bg-card">
      {/* Brand & Role Header */}
      <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
        <Link
          href={meta.defaultRoute}
          className="flex items-center gap-2.5 min-w-0"
          onClick={onCloseMobile}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20">
            <Activity className="h-5 w-5" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight text-foreground">
              MedPulse
            </span>
            <span className="block truncate text-[11px] font-medium text-muted-foreground">
              {meta.title}
            </span>
          </div>
        </Link>

        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden shrink-0"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Role-Specific Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const label = item.roleLabels?.[role] ?? item.label;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`sidebar-active-pill-${role}`}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-primary/10 ring-1 ring-primary/20"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Role Footer */}
      <div className="border-t border-border/70 p-4">
        <div className="rounded-xl bg-muted/60 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Active Role
            </p>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold",
                meta.badgeClass,
              )}
            >
              {role}
            </span>
          </div>
          <p className="mt-1 truncate text-xs font-medium text-foreground">
            {meta.subtitle}
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block lg:w-64 lg:shrink-0">{content}</div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 flex h-full">{content}</div>
        </div>
      )}
    </>
  );
}
