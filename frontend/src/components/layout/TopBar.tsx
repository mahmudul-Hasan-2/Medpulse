"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Bell, Menu, Moon, Sun, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopbarProps {
  title?: string;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  unreadNotifications?: number;
  socketConnected?: boolean;
  onOpenMobileNav?: () => void;
  onLogout?: () => void;
}

interface TriggerProps {
  asChild?: boolean;
  children?: React.ReactNode;
}

const TypedDropdownMenuTrigger =
  DropdownMenuTrigger as unknown as React.ComponentType<TriggerProps>;

export function Topbar({
  title = "Dashboard",
  userName = "Guest User",
  userEmail = "user@medpulse.health",
  userRole = "PATIENT",
  unreadNotifications = 0,
  socketConnected = false,
  onOpenMobileNav,
  onLogout,
}: TopbarProps) {
  const { theme, setTheme } = useTheme();

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "MP";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/80 bg-card/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Socket Indicator */}
        <div className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground sm:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              socketConnected ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          <span>{socketConnected ? "Live" : "Syncing"}</span>
        </div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle dark mode"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        {/* Notifications Pill */}
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadNotifications > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {unreadNotifications > 9 ? "9+" : unreadNotifications}
            </span>
          )}
        </Button>

        {/* Profile Dropdown */}
        <DropdownMenu>
          <TypedDropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2.5 rounded-full pl-1.5 pr-2.5"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/12 text-xs font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-xs font-semibold leading-none text-foreground">
                  {userName}
                </p>
                <p className="mt-1 text-[11px] leading-none text-muted-foreground">
                  {userRole}
                </p>
              </div>
            </Button>
          </TypedDropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="space-y-1">
              <p className="text-xs font-semibold">{userName}</p>
              <p className="truncate text-[11px] font-normal text-muted-foreground">
                {userEmail}
              </p>
              <Badge variant="secondary" className="mt-1 text-[10px]">
                {userRole}
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <User className="mr-2 h-4 w-4" />
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
