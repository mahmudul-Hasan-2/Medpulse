"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="surface-card mx-auto my-10 max-w-xl border-destructive/30 p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-semibold tracking-tight">
        Workspace failed to load
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {error.message ||
          "A temporary error occurred while rendering this view."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={reset} size="sm" className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Reload View
        </Button>
      </div>
    </div>
  );
}
