"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

interface DemoAccount {
  role: string;
  label: string;
  email: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "ADMIN",
    label: "Admin",
    email: "admin@medpulse.health",
    password: "ChangeMe@123",
  },
  {
    role: "DOCTOR",
    label: "Doctor",
    email: "dr.chen@medpulse.health",
    password: "ChangeMe@123",
  },
  {
    role: "RECEPTIONIST",
    label: "Reception",
    email: "reception@medpulse.health",
    password: "ChangeMe@123",
  },
  {
    role: "LAB_TECH",
    label: "Lab Tech",
    email: "labtech@medpulse.health",
    password: "ChangeMe@123",
  },
  {
    role: "PATIENT",
    label: "Patient",
    email: "alex.rivera@example.com",
    password: "ChangeMe@123",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function applyDemoAccount(account: DemoAccount) {
    setErrorMsg(null);
    setEmail(account.email);
    setPassword(account.password);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      const { user, accessToken, refreshToken } = res.data.data;
      setSession(user, accessToken, refreshToken);
      router.replace("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Unable to sign in. Please check your credentials.";
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="space-y-1.5">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground">
          Sign in to manage appointments, check queue tokens, or view reports.
        </p>
      </div>

      {/* Demo Accounts Quick Fill */}
      <div className="space-y-2 rounded-xl border border-border/80 bg-muted/35 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Demo Accounts (Quick Fill)
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            Pass: ChangeMe@123
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DEMO_ACCOUNTS.map((acc) => {
            const isSelected = email === acc.email;
            return (
              <Button
                key={acc.role}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                disabled={submitting}
                onClick={() => applyDemoAccount(acc)}
                className="h-7 px-2.5 text-xs"
              >
                {acc.label}
              </Button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
        >
          {errorMsg}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="alex.rivera@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <motion.div whileTap={{ scale: 0.99 }}>
          <Button
            type="submit"
            disabled={submitting}
            className="w-full gap-2 py-5 text-sm font-medium"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </motion.div>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        New patient?{" "}
        <Link
          href="/register"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create a patient account
        </Link>
      </p>
    </motion.div>
  );
}
