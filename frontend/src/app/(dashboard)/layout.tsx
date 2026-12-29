"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { io } from "socket.io-client";
import {
  Bell,
  Building2,
  CalendarCheck,
  Clock,
  FileText,
  FlaskConical,
  Home,
  LayoutDashboard,
  LogOut,
  Moon,
  Stethoscope,
  Sun,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { api } from "@/lib/api";
import { useAuthStore, type UserRole } from "@/store/auth-store";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  showUnreadBadge?: boolean;
}

const ALL_NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "ADMIN"],
  },
  {
    href: "/appointments",
    label: "Appointments",
    icon: CalendarCheck,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"],
  },
  {
    href: "/queue",
    label: "Live Queue",
    icon: Clock,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"],
  },
  {
    href: "/lab",
    label: "Lab & Reports",
    icon: FlaskConical,
    roles: ["PATIENT", "DOCTOR", "LAB_TECH", "ADMIN"],
  },
  {
    href: "/doctors",
    label: "Doctors & Slots",
    icon: Stethoscope,
    roles: ["PATIENT", "RECEPTIONIST", "ADMIN"],
  },
  {
    href: "/appointments/book",
    label: "Payments & Booking",
    icon: FileText,
    roles: ["PATIENT", "RECEPTIONIST", "ADMIN"],
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
    roles: ["PATIENT", "DOCTOR", "RECEPTIONIST", "LAB_TECH", "ADMIN"],
    showUnreadBadge: true,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, accessToken, hydrate, logout } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!accessToken) {
      setUnreadCount(0);
      return;
    }

    let active = true;
    api
      .get("/notifications")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const unread = list.filter(
          (n: { isRead?: boolean }) => !n.isRead,
        ).length;
        setUnreadCount(unread);
      })
      .catch(() => {
        if (active) setUnreadCount(0);
      });

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
    const socket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ["websocket", "polling"],
    });

    socket.on("notification:new", () => {
      if (active) setUnreadCount((c) => c + 1);
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [accessToken, pathname]);

  const role: UserRole = user?.role ?? "PATIENT";

  const visibleNavItems = useMemo(
    () => ALL_NAV_ITEMS.filter((item) => item.roles.includes(role)),
    [role],
  );

  const initials = useMemo(() => {
    const source = user?.fullName || user?.email || "MP";
    return source
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }, [user]);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Dynamic Sidebar */}
      <aside className="w-full md:w-64 md:shrink-0 border-b md:border-b-0 md:border-r border-border bg-card flex flex-col justify-between">
        <div className="min-w-0">
          <div className="h-16 px-5 border-b border-border flex items-center justify-between gap-3">
            <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg border border-border bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                MP
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">
                  MedPulse
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {role === "ADMIN"
                    ? "Admin Operations"
                    : role === "DOCTOR"
                      ? "Clinical Desk"
                      : role === "LAB_TECH"
                        ? "Diagnostic Lab"
                        : role === "RECEPTIONIST"
                          ? "Front Desk"
                          : "Patient Portal"}
                </p>
              </div>
            </Link>
          </div>

          <nav className="p-3 space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.showUnreadBadge && unreadCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="h-5 min-w-5 px-1.5 text-[10px] justify-center"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Dynamic Role & Session Footer */}
        <div className="p-4 border-t border-border hidden md:block space-y-2.5">
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <span>Active Role</span>
              {role === "ADMIN" ? (
                <Building2 className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Users className="h-3.5 w-3.5 text-primary" />
              )}
            </div>
            <p className="mt-1 text-xs font-semibold text-foreground">{role}</p>
            {user?.email && (
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 md:px-6 border-b border-border bg-card flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-sm md:text-base font-semibold truncate">
              MedPulse Workspace
            </h1>
            <Badge
              variant="outline"
              className="hidden sm:inline-flex text-[11px]"
            >
              {role}
            </Badge>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => router.push("/")}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <div className="flex items-center gap-2.5 pl-1">
              <div className="h-8 w-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                {initials}
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold leading-tight">
                  {user?.fullName ?? "Guest User"}
                </p>
                <p className="text-[11px] text-muted-foreground">{role}</p>
              </div>
            </div>

            {user && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Logout</span>
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 min-w-0 p-4 md:p-6">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
