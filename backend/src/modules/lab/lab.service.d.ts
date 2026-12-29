import type { Server as SocketServer } from "socket.io";
export declare class LabService {
    listSamples(branchId?: string): Promise<{
        id: string;
        branchId: string;
        appointmentId: string;
        patientId: string;
        serviceId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "COMPLETED" | "COLLECTED" | "IN_TRANSIT" | "RECEIVED" | "PROCESSING" | "REJECTED";
        updatedAt: Date;
        collectedById: string | null;
        collectedAt: Date;
        completedAt: Date | null;
        receivedAt: Date | null;
        sampleCode: string;
        sampleType: string;
    }[]>;
    createSample(collectorUserId: string, input: {
        branchId: string;
        appointmentId: string;
        patientId: string;
        serviceId: string;
        sampleType: string;
    }, io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        appointmentId: string;
        patientId: string;
        serviceId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "COMPLETED" | "COLLECTED" | "IN_TRANSIT" | "RECEIVED" | "PROCESSING" | "REJECTED";
        updatedAt: Date;
        collectedById: string | null;
        collectedAt: Date;
        completedAt: Date | null;
        receivedAt: Date | null;
        sampleCode: string;
        sampleType: string;
    }>;
    updateSampleStatus(id: string, status: "COLLECTED" | "RECEIVED" | "PROCESSING" | "COMPLETED" | "REJECTED", io?: SocketServer): Promise<{
        id: string;
        branchId: string;
        appointmentId: string;
        patientId: string;
        serviceId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "COMPLETED" | "COLLECTED" | "IN_TRANSIT" | "RECEIVED" | "PROCESSING" | "REJECTED";
        updatedAt: Date;
        collectedById: string | null;
        collectedAt: Date;
        completedAt: Date | null;
        receivedAt: Date | null;
        sampleCode: string;
        sampleType: string;
    }>;
    uploadReport(input: {
        labSampleId: string;
        patientId: string;
        findings?: string | null;
        resultData?: Record<string, unknown>;
        fileUrl?: string | null;
    }, io?: SocketServer): Promise<{
        id: string;
        patientId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "DRAFT" | "PENDING_REVIEW" | "VERIFIED" | "PUBLISHED";
        updatedAt: Date;
        labSampleId: string;
        verifiedById: string | null;
        fileUrl: string | null;
        findings: string | null;
        publishedAt: Date | null;
        reportNumber: string;
        resultData: import("@prisma/orm-postgres/contract-types").JsonValue;
        verifiedAt: Date | null;
    }>;
    approveAndNotifyReport(id: string, verifierUserId: string, options: {
        publish?: boolean;
        findings?: string;
    }, io?: SocketServer): Promise<{
        id: string;
        patientId: string;
        createdAt: Date;
        deletedAt: Date | null;
        status: "DRAFT" | "PENDING_REVIEW" | "VERIFIED" | "PUBLISHED";
        updatedAt: Date;
        labSampleId: string;
        verifiedById: string | null;
        fileUrl: string | null;
        findings: string | null;
        publishedAt: Date | null;
        reportNumber: string;
        resultData: import("@prisma/orm-postgres/contract-types").JsonValue;
        verifiedAt: Date | null;
    } | {
        updatedAt: Date;
        publishedAt: Date | null;
        verifiedAt: Date;
        findings: string | null;
        verifiedById: string;
        status: string;
        id: string;
        patientId: string;
        createdAt: Date;
        deletedAt: Date | null;
        labSampleId: string;
        fileUrl: string | null;
        reportNumber: string;
        resultData: import("@prisma/orm-postgres/contract-types").JsonValue;
    }>;
}
export declare const labService: LabService;
//# sourceMappingURL=lab.service.d.ts.map