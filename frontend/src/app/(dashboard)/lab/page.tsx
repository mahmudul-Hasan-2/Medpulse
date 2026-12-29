"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  FlaskConical,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

interface LabSample {
  id: string;
  sampleCode: string;
  branchId: string;
  patientId: string;
  sampleType: string;
  status: "COLLECTED" | "RECEIVED" | "PROCESSING" | "COMPLETED" | "REJECTED";
}

export default function LabPanelPage() {
  const [samples, setSamples] = useState<LabSample[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Upload Report Form
  const [labSampleId, setLabSampleId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [findings, setFindings] = useState("");
  const [uploading, setUploading] = useState(false);

  // Approval Form
  const [reportId, setReportId] = useState("");
  const [approving, setApproving] = useState(false);

  async function loadSamples() {
    setLoading(true);
    try {
      const res = await api.get("/lab/samples");
      setSamples(res.data?.data ?? []);
    } catch {
      setSamples([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSamples();
  }, []);

  async function updateSampleStatus(
    id: string,
    status: "RECEIVED" | "PROCESSING" | "COMPLETED",
  ) {
    setFeedback(null);
    await api.patch(`/lab/samples/${id}/status`, { status });
    setSamples((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    setFeedback(`Sample updated to ${status}`);
  }

  async function handleUploadReport(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    setFeedback(null);
    try {
      const res = await api.post("/lab/reports", {
        labSampleId: labSampleId.trim(),
        patientId: patientId.trim(),
        findings: findings.trim() || null,
      });
      const createdId = res.data?.data?.id as string | undefined;
      if (createdId) setReportId(createdId);
      setFeedback(`Report uploaded: ${res.data?.data?.reportNumber}`);
      setFindings("");
    } catch (err: unknown) {
      setFeedback(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Report upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleApproveReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportId.trim()) return;
    setApproving(true);
    setFeedback(null);
    try {
      await api.patch(`/lab/reports/${reportId.trim()}/approve`, {
        publish: true,
      });
      setFeedback("Report verified, published, and patient notified.");
      setReportId("");
    } catch (err: unknown) {
      setFeedback(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Approval failed (requires DOCTOR or ADMIN role).",
      );
    } finally {
      setApproving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Diagnostic Lab &amp; Reports
          </h2>
          <p className="text-sm text-muted-foreground">
            Track specimens from collection to published diagnostic reports.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadSamples}
          disabled={loading}
          className="gap-1.5"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh Samples
        </Button>
      </div>

      {feedback && (
        <div className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-2.5 text-xs font-medium text-primary">
          {feedback}
        </div>
      )}

      {/* Sample Tracking List */}
      <div className="surface-card p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold">
          <FlaskConical className="h-4 w-4 text-primary" />
          Active Specimens
        </h3>

        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : samples.length === 0 ? (
          <p className="rounded-xl bg-muted/40 p-8 text-center text-xs text-muted-foreground">
            No lab samples recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {samples.map((s) => (
              <motion.div
                key={s.id}
                layout
                className="flex flex-col justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      {s.sampleCode}
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      {s.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Type: {s.sampleType}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setLabSampleId(s.id);
                      setPatientId(s.patientId);
                    }}
                  >
                    Select for Report
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateSampleStatus(s.id, "PROCESSING")}
                  >
                    Process
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateSampleStatus(s.id, "COMPLETED")}
                  >
                    Complete
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Upload & Approval Workflow */}
      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleUploadReport}
          className="surface-card space-y-4 p-6"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Upload className="h-4 w-4 text-primary" />
            Upload Diagnostic Report
          </h3>
          <div className="space-y-1.5">
            <Label>Lab Sample ID</Label>
            <Input
              required
              placeholder="Sample UUID"
              value={labSampleId}
              onChange={(e) => setLabSampleId(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Patient Profile ID</Label>
            <Input
              required
              placeholder="Patient Profile UUID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Findings Summary</Label>
            <Input
              placeholder="All biomarkers within normal reference range."
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={uploading} className="w-full gap-2">
            {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
            Upload Report
          </Button>
        </form>

        <form
          onSubmit={handleApproveReport}
          className="surface-card space-y-4 p-6"
        >
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Approve &amp; Publish Workflow
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Verifying a report locks the findings, marks the status as{" "}
            <span className="font-mono font-semibold text-foreground">
              PUBLISHED
            </span>
            , and sends an instant in-app notification to the patient.
          </p>
          <div className="space-y-1.5">
            <Label>Report ID</Label>
            <Input
              required
              placeholder="Report UUID"
              value={reportId}
              onChange={(e) => setReportId(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={approving} className="w-full gap-2">
            {approving && <Loader2 className="h-4 w-4 animate-spin" />}
            Verify &amp; Notify Patient
          </Button>
        </form>
      </div>
    </div>
  );
}
