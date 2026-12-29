"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { io } from "socket.io-client";
import { Bell, CheckCheck, Loader2, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

type NotificationChannel = "IN_APP" | "EMAIL" | "SMS" | "PUSH";

interface NotificationItem {
  id: string;
  userId: string;
  channel: NotificationChannel;
  title: string;
  message: string;
  isRead: boolean;
  sentAt?: string | null;
  readAt?: string | null;
  createdAt: string;
}

const CAN_SEND_ROLES = new Set(["ADMIN", "RECEPTIONIST", "DOCTOR", "LAB_TECH"]);

export default function NotificationsPage() {
  const { user, accessToken } = useAuthStore();
  const canSend = Boolean(user?.role && CAN_SEND_ROLES.has(user.role));

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Send notification form state (for staff/admin)
  const [targetUserId, setTargetUserId] = useState("");
  const [channel, setChannel] = useState<NotificationChannel>("IN_APP");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.get("/notifications/me");
      const list: NotificationItem[] = Array.isArray(res.data?.data)
        ? res.data.data
        : [];
      setItems(list);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Could not load notifications. Please sign in.";
      setErrorMsg(msg);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Real-time incoming notification listener
  useEffect(() => {
    if (!accessToken) return;

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
    const socket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ["websocket", "polling"],
    });

    const handleNewNotification = (payload: NotificationItem) => {
      if (!payload?.id) return;
      setItems((prev) => {
        if (prev.some((n) => n.id === payload.id)) return prev;
        return [payload, ...prev];
      });
    };

    socket.on("notification:new", handleNewNotification);
    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.disconnect();
    };
  }, [accessToken]);

  async function handleMarkAsRead(id: string) {
    setMarkingId(id);
    setErrorMsg(null);
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      const updated: NotificationItem | undefined = res.data?.data;
      setItems((prev) =>
        prev.map((n) =>
          n.id === id
            ? (updated ?? {
                ...n,
                isRead: true,
                readAt: new Date().toISOString(),
              })
            : n,
        ),
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to mark notification as read.";
      setErrorMsg(msg);
    } finally {
      setMarkingId(null);
    }
  }

  async function handleSendNotification(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!targetUserId.trim() || !title.trim() || !message.trim()) {
      setErrorMsg("Target User ID, title, and message are required.");
      return;
    }

    setSending(true);
    try {
      await api.post("/notifications", {
        userId: targetUserId.trim(),
        channel,
        title: title.trim(),
        message: message.trim(),
      });
      setSuccessMsg("Notification sent successfully.");
      setTitle("");
      setMessage("");
      if (targetUserId.trim() === user?.id) {
        await loadNotifications();
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Failed to send notification.";
      setErrorMsg(msg);
    } finally {
      setSending(false);
    }
  }

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="w-full max-w-full min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-semibold tracking-tight">
              Notifications
            </h2>
            <Badge variant="secondary" className="font-mono text-xs">
              {unreadCount} unread
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Queue alerts, appointment updates, and verified lab report notices.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadNotifications}
          disabled={loading}
          className="gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {successMsg}
        </div>
      )}

      <div
        className={`grid min-w-0 gap-6 ${canSend ? "lg:grid-cols-3" : "grid-cols-1"}`}
      >
        {/* Notification Feed */}
        <div
          className={`surface-card min-w-0 p-6 ${canSend ? "lg:col-span-2" : ""}`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">
              Recent Alerts
            </h3>
            <span className="text-xs text-muted-foreground">
              Total: {items.length}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center">
              <Bell className="mx-auto h-7 w-7 text-muted-foreground/60" />
              <p className="mt-2.5 text-sm font-medium">No notifications yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                You will be notified here when queue or lab updates arrive.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-start ${
                    item.isRead
                      ? "border-border/60 bg-muted/20"
                      : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {item.title}
                      </span>
                      <Badge
                        variant="outline"
                        className="font-mono text-[10px]"
                      >
                        {item.channel}
                      </Badge>
                      {!item.isRead && (
                        <Badge className="text-[10px]">Unread</Badge>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground/80">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {!item.isRead && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={markingId === item.id}
                      onClick={() => handleMarkAsRead(item.id)}
                      className="shrink-0 gap-1.5"
                    >
                      {markingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCheck className="h-3.5 w-3.5" />
                      )}
                      Mark Read
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Dispatch Notification Panel (ADMIN / RECEPTIONIST / DOCTOR / LAB_TECH) */}
        {canSend && (
          <div className="surface-card min-w-0 p-6 self-start">
            <h3 className="text-base font-semibold tracking-tight">
              Send Notification
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Dispatch an alert to a patient or staff user.
            </p>

            <form onSubmit={handleSendNotification} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="targetUserId">Target User ID</Label>
                <Input
                  id="targetUserId"
                  placeholder="Enter recipient user UUID"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="channel">Channel</Label>
                <select
                  id="channel"
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as NotificationChannel)
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="IN_APP">IN_APP</option>
                  <option value="EMAIL">EMAIL</option>
                  <option value="SMS">SMS</option>
                  <option value="PUSH">PUSH</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notifTitle">Title</Label>
                <Input
                  id="notifTitle"
                  placeholder="e.g. Lab Report Published"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notifMessage">Message</Label>
                <textarea
                  id="notifMessage"
                  rows={3}
                  placeholder="Write notification details..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <Button type="submit" disabled={sending} className="w-full gap-2">
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Alert
                  </>
                )}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
