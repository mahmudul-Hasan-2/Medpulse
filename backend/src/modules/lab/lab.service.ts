import crypto from "node:crypto";
import type { Server as SocketServer } from "socket.io";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import { emitLabUpdate } from "../../utils/socketEmitter";
import { notificationService } from "../notifications/notification.service";

type JsonScalar = string | number | boolean | null;
type JsonArray = JsonScalar[] | JsonObject[];
type JsonObject = { [key: string]: JsonValue };
type JsonValue = JsonScalar | JsonArray | JsonObject;

export class LabService {
  async listSamples(branchId?: string) {
    const samples = await db.orm.public.LabSample.where((s) =>
      s.deletedAt.isNull(),
    ).all();
    return branchId ? samples.filter((s) => s.branchId === branchId) : samples;
  }

  async createSample(
    collectorUserId: string,
    input: {
      branchId: string;
      appointmentId: string;
      patientId: string;
      serviceId: string;
      sampleType: string;
    },
    io?: SocketServer,
  ) {
    const existing = await db.orm.public.LabSample.where((s) =>
      s.appointmentId.eq(input.appointmentId),
    ).first();
    if (existing) {
      throw ApiError.conflict(
        "Lab sample already registered for this appointment",
      );
    }

    const now = new Date();
    const sampleCode = `SMP-${now.getUTCFullYear()}-${crypto
      .randomUUID()
      .slice(0, 6)
      .toUpperCase()}`;

    const created = await db.orm.public.LabSample.create({
      id: crypto.randomUUID(),
      sampleCode,
      branchId: input.branchId,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      serviceId: input.serviceId,
      collectedById: collectorUserId,
      sampleType: input.sampleType.trim(),
      status: "COLLECTED",
      receivedAt: now,
      updatedAt: now,
    });

    emitLabUpdate(io, created.branchId, "lab:sample-created", created);
    return created;
  }

  async updateSampleStatus(
    id: string,
    status: "COLLECTED" | "RECEIVED" | "PROCESSING" | "COMPLETED" | "REJECTED",
    io?: SocketServer,
  ) {
    const sample = await db.orm.public.LabSample.where((s) =>
      s.id.eq(id),
    ).first();
    if (!sample || sample.deletedAt) {
      throw ApiError.notFound("Lab sample not found");
    }

    const now = new Date();
    const patch = {
      status,
      ...(status === "COMPLETED" ? { completedAt: now } : {}),
      updatedAt: now,
    };

    const sampleCollection = db.orm.public.LabSample as unknown as {
      where: (fn: (s: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const filteredSample = sampleCollection.where((s) => s.id.eq(sample.id));
    const rawUpdated =
      typeof filteredSample.updateFirst === "function"
        ? await filteredSample.updateFirst(patch)
        : typeof filteredSample.update === "function"
          ? await filteredSample.update(patch)
          : null;

    const updated =
      rawUpdated && typeof rawUpdated === "object"
        ? Array.isArray(rawUpdated) &&
          rawUpdated[0] &&
          typeof rawUpdated[0] === "object"
          ? { ...sample, ...(rawUpdated[0] as Record<string, unknown>) }
          : { ...sample, ...(rawUpdated as Record<string, unknown>) }
        : { ...sample, ...patch };

    emitLabUpdate(io, sample.branchId, "lab:sample-updated", updated);
    return updated;
  }

  async uploadReport(
    input: {
      labSampleId: string;
      patientId: string;
      findings?: string | null;
      resultData?: Record<string, unknown>;
      fileUrl?: string | null;
    },
    io?: SocketServer,
  ) {
    const sample = await db.orm.public.LabSample.where((s) =>
      s.id.eq(input.labSampleId),
    ).first();
    if (!sample || sample.deletedAt) {
      throw ApiError.notFound("Lab sample not found");
    }

    const existing = await db.orm.public.Report.where((r) =>
      r.labSampleId.eq(sample.id),
    ).first();
    if (existing) {
      throw ApiError.conflict("Report already exists for this lab sample");
    }

    const now = new Date();
    const reportNumber = `RPT-${now.getUTCFullYear()}-${crypto
      .randomUUID()
      .slice(0, 6)
      .toUpperCase()}`;

    const report = await db.orm.public.Report.create({
      id: crypto.randomUUID(),
      reportNumber,
      labSampleId: sample.id,
      patientId: input.patientId,
      status: "PENDING_REVIEW",
      findings: input.findings ?? null,
      ...(input.resultData !== undefined
        ? { resultData: input.resultData as JsonValue }
        : {}),
      fileUrl: input.fileUrl ?? null,
      updatedAt: now,
    });

    emitLabUpdate(io, sample.branchId, "lab:report-uploaded", report);
    return report;
  }

  async approveAndNotifyReport(
    id: string,
    verifierUserId: string,
    options: { publish?: boolean; findings?: string },
    io?: SocketServer,
  ) {
    const report = await db.orm.public.Report.where((r) => r.id.eq(id)).first();
    if (!report || report.deletedAt) {
      throw ApiError.notFound("Report not found");
    }

    const now = new Date();
    const nextStatus = options.publish !== false ? "PUBLISHED" : "VERIFIED";

    const patch = {
      verifiedById: verifierUserId,
      status: nextStatus,
      ...(options.findings !== undefined ? { findings: options.findings } : {}),
      verifiedAt: now,
      ...(nextStatus === "PUBLISHED" ? { publishedAt: now } : {}),
      updatedAt: now,
    };

    const reportCollection = db.orm.public.Report as unknown as {
      where: (fn: (r: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const filteredReport = reportCollection.where((r) => r.id.eq(report.id));
    const rawUpdated =
      typeof filteredReport.updateFirst === "function"
        ? await filteredReport.updateFirst(patch)
        : typeof filteredReport.update === "function"
          ? await filteredReport.update(patch)
          : null;

    const updated =
      rawUpdated && typeof rawUpdated === "object"
        ? Array.isArray(rawUpdated) &&
          rawUpdated[0] &&
          typeof rawUpdated[0] === "object"
          ? { ...report, ...(rawUpdated[0] as Record<string, unknown>) }
          : { ...report, ...(rawUpdated as Record<string, unknown>) }
        : { ...report, ...patch };

    const sample = await db.orm.public.LabSample.where((s) =>
      s.id.eq(report.labSampleId),
    ).first();
    if (sample) {
      emitLabUpdate(io, sample.branchId, "lab:report-approved", updated);
    }

    const patientProfile = await db.orm.public.PatientProfile.where((p) =>
      p.id.eq(report.patientId),
    ).first();

    if (patientProfile) {
      await notificationService.createNotification(
        {
          userId: patientProfile.userId,
          channel: "IN_APP",
          title: `Diagnostic Report ${report.reportNumber} Ready`,
          message:
            nextStatus === "PUBLISHED"
              ? `Your diagnostic report (${report.reportNumber}) has been verified and published.`
              : `Your diagnostic report (${report.reportNumber}) has been verified.`,
        },
        io,
      );
    }

    return updated;
  }
}

export const labService = new LabService();
