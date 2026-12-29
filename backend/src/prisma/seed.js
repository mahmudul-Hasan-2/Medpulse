import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import BigNumber from "bignumber.js";
import { db } from "./db";
function id() {
    return crypto.randomUUID();
}
function now() {
    return new Date();
}
async function seed() {
    const passwordHash = await bcrypt.hash("ChangeMe@123", 10);
    // 1. Branches (3 branches)
    const centralBranch = await db.orm.public.Branch.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "BR-CTR",
            name: "MedPulse Central Diagnostic & Clinic",
            address: "120 Health Avenue, Suite 400",
            city: "Chicago",
            phone: "+1-312-555-0140",
            email: "central@medpulse.health",
            isActive: true,
            updatedAt: now(),
        },
        update: {
            name: "MedPulse Central Diagnostic & Clinic",
            isActive: true,
            updatedAt: now(),
        },
    });
    const northBranch = await db.orm.public.Branch.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "BR-NTH",
            name: "MedPulse Northside Imaging & Lab",
            address: "880 Lakeview Blvd",
            city: "Evanston",
            phone: "+1-847-555-0192",
            email: "northside@medpulse.health",
            isActive: true,
            updatedAt: now(),
        },
        update: {
            name: "MedPulse Northside Imaging & Lab",
            isActive: true,
            updatedAt: now(),
        },
    });
    const westBranch = await db.orm.public.Branch.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "BR-WST",
            name: "MedPulse Westgate Health & Diagnostics",
            address: "540 Oak Park Ave, Floor 2",
            city: "Oak Park",
            phone: "+1-708-555-0165",
            email: "westgate@medpulse.health",
            isActive: true,
            updatedAt: now(),
        },
        update: {
            name: "MedPulse Westgate Health & Diagnostics",
            isActive: true,
            updatedAt: now(),
        },
    });
    // 2. Specialties (4 specialties)
    const cardiology = await db.orm.public.Specialty.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "CARD",
            name: "Cardiology",
            description: "Heart rhythm, blood pressure, and cardiovascular diagnostics",
            updatedAt: now(),
        },
        update: {
            name: "Cardiology",
            updatedAt: now(),
        },
    });
    const pathology = await db.orm.public.Specialty.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "PATH",
            name: "Clinical Pathology & Lab",
            description: "Blood panels, metabolic profiles, and microbiology testing",
            updatedAt: now(),
        },
        update: {
            name: "Clinical Pathology & Lab",
            updatedAt: now(),
        },
    });
    const radiology = await db.orm.public.Specialty.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "RAD",
            name: "Radiology & Imaging",
            description: "Digital X-ray, ultrasound, and non-invasive imaging",
            updatedAt: now(),
        },
        update: {
            name: "Radiology & Imaging",
            updatedAt: now(),
        },
    });
    const generalMed = await db.orm.public.Specialty.upsert({
        conflictOn: ["code"],
        create: {
            id: id(),
            code: "GENM",
            name: "Internal & Preventive Medicine",
            description: "Routine health checkups, wellness packages, and metabolic care",
            updatedAt: now(),
        },
        update: {
            name: "Internal & Preventive Medicine",
            updatedAt: now(),
        },
    });
    // 3. Users across all 5 roles (kept at the 7 seeded users)
    async function ensureUser(input) {
        const existing = await db.orm.public.User.where((u) => u.email.eq(input.email)).first();
        if (existing)
            return existing;
        return db.orm.public.User.create({
            id: id(),
            email: input.email,
            phone: input.phone,
            passwordHash,
            fullName: input.fullName,
            role: input.role,
            isActive: true,
            updatedAt: now(),
        });
    }
    const adminUser = await ensureUser({
        email: "admin@medpulse.health",
        phone: "+1-312-555-0101",
        fullName: "Nadia Rahman",
        role: "ADMIN",
    });
    const receptionistUser = await ensureUser({
        email: "reception@medpulse.health",
        phone: "+1-312-555-0102",
        fullName: "Tariq Mahmud",
        role: "RECEPTIONIST",
    });
    const labTechUser = await ensureUser({
        email: "labtech@medpulse.health",
        phone: "+1-312-555-0103",
        fullName: "Samira Chowdhury",
        role: "LAB_TECH",
    });
    const doc1User = await ensureUser({
        email: "dr.chen@medpulse.health",
        phone: "+1-312-555-0110",
        fullName: "Dr. Kevin Chen",
        role: "DOCTOR",
    });
    const doc2User = await ensureUser({
        email: "dr.patel@medpulse.health",
        phone: "+1-847-555-0111",
        fullName: "Dr. Ananya Patel",
        role: "DOCTOR",
    });
    const patient1User = await ensureUser({
        email: "alex.rivera@example.com",
        phone: "+1-312-555-0201",
        fullName: "Alex Rivera",
        role: "PATIENT",
    });
    const patient2User = await ensureUser({
        email: "maya.lin@example.com",
        phone: "+1-847-555-0202",
        fullName: "Maya Lin",
        role: "PATIENT",
    });
    // 4. Doctor & Patient Profiles
    const doc1Profile = await db.orm.public.DoctorProfile.upsert({
        conflictOn: ["userId"],
        create: {
            id: id(),
            userId: doc1User.id,
            branchId: centralBranch.id,
            specialtyId: cardiology.id,
            licenseNumber: "MED-IL-88412",
            consultationFee: new BigNumber("120.00"),
            slotMinutes: 20,
            bio: "Board-certified cardiologist focusing on preventive care and ECG diagnostics.",
            isAvailable: true,
            updatedAt: now(),
        },
        update: {
            branchId: centralBranch.id,
            specialtyId: cardiology.id,
            consultationFee: new BigNumber("120.00"),
            isAvailable: true,
            updatedAt: now(),
        },
    });
    const doc2Profile = await db.orm.public.DoctorProfile.upsert({
        conflictOn: ["userId"],
        create: {
            id: id(),
            userId: doc2User.id,
            branchId: northBranch.id,
            specialtyId: pathology.id,
            licenseNumber: "MED-IL-91045",
            consultationFee: new BigNumber("95.00"),
            slotMinutes: 15,
            bio: "Consultant pathologist overseeing clinical chemistry and diagnostic panels.",
            isAvailable: true,
            updatedAt: now(),
        },
        update: {
            branchId: northBranch.id,
            specialtyId: pathology.id,
            consultationFee: new BigNumber("95.00"),
            isAvailable: true,
            updatedAt: now(),
        },
    });
    const patient1Profile = await db.orm.public.PatientProfile.upsert({
        conflictOn: ["userId"],
        create: {
            id: id(),
            userId: patient1User.id,
            medicalRecordNo: "MRN-2026-0001",
            dateOfBirth: new Date("1992-05-14T00:00:00.000Z"),
            gender: "Male",
            bloodGroup: "O+",
            emergencyContact: "Elena Rivera (+1-312-555-0299)",
            allergies: "Penicillin",
            address: "410 W Madison St, Chicago, IL",
            updatedAt: now(),
        },
        update: {
            updatedAt: now(),
        },
    });
    const patient2Profile = await db.orm.public.PatientProfile.upsert({
        conflictOn: ["userId"],
        create: {
            id: id(),
            userId: patient2User.id,
            medicalRecordNo: "MRN-2026-0002",
            dateOfBirth: new Date("1988-11-03T00:00:00.000Z"),
            gender: "Female",
            bloodGroup: "A-",
            emergencyContact: "David Lin (+1-847-555-0298)",
            allergies: "None known",
            address: "215 Sherman Ave, Evanston, IL",
            updatedAt: now(),
        },
        update: {
            updatedAt: now(),
        },
    });
    // 5. Services across categories (CONSULTATION, DIAGNOSTIC_TEST, IMAGING, HEALTH_PACKAGE)
    async function ensureService(input) {
        return db.orm.public.Service.upsert({
            conflictOn: ["code"],
            create: {
                id: id(),
                branchId: input.branchId,
                specialtyId: input.specialtyId,
                code: input.code,
                name: input.name,
                category: input.category,
                price: new BigNumber(input.price),
                turnaroundHours: input.turnaroundHours,
                specimenType: input.specimenType ?? null,
                isActive: true,
                updatedAt: now(),
            },
            update: {
                branchId: input.branchId,
                specialtyId: input.specialtyId,
                name: input.name,
                category: input.category,
                price: new BigNumber(input.price),
                turnaroundHours: input.turnaroundHours,
                specimenType: input.specimenType ?? null,
                isActive: true,
                updatedAt: now(),
            },
        });
    }
    const consultService = await ensureService({
        branchId: centralBranch.id,
        specialtyId: cardiology.id,
        code: "SRV-CARD-CONS",
        name: "Cardiology Specialist Consultation",
        category: "CONSULTATION",
        price: "120.00",
        turnaroundHours: 1,
    });
    const cbcService = await ensureService({
        branchId: centralBranch.id,
        specialtyId: pathology.id,
        code: "SRV-LAB-CBC",
        name: "Complete Blood Count (CBC) Panel",
        category: "DIAGNOSTIC_TEST",
        price: "45.00",
        turnaroundHours: 12,
        specimenType: "EDTA Whole Blood",
    });
    const hba1cService = await ensureService({
        branchId: centralBranch.id,
        specialtyId: pathology.id,
        code: "SRV-LAB-HBA1C",
        name: "HbA1c & Fasting Glucose Panel",
        category: "DIAGNOSTIC_TEST",
        price: "55.00",
        turnaroundHours: 18,
        specimenType: "Whole Blood / Serum",
    });
    const lipidService = await ensureService({
        branchId: northBranch.id,
        specialtyId: pathology.id,
        code: "SRV-LAB-LIPID",
        name: "Comprehensive Lipid & Metabolic Panel",
        category: "DIAGNOSTIC_TEST",
        price: "75.00",
        turnaroundHours: 24,
        specimenType: "Serum",
    });
    const xrayService = await ensureService({
        branchId: northBranch.id,
        specialtyId: radiology.id,
        code: "SRV-IMG-XRAY",
        name: "Digital Chest X-Ray (PA View)",
        category: "IMAGING",
        price: "85.00",
        turnaroundHours: 6,
        specimenType: "Imaging Study",
    });
    const wellnessPackageService = await ensureService({
        branchId: westBranch.id,
        specialtyId: generalMed.id,
        code: "SRV-PKG-WELL",
        name: "Executive Preventive Wellness Checkup",
        category: "HEALTH_PACKAGE",
        price: "190.00",
        turnaroundHours: 24,
        specimenType: "Blood + Urine + ECG",
    });
    // 6. Appointments (6 appointments across statuses & branches)
    async function ensureAppointment(bookingRef, createInput) {
        const existing = await db.orm.public.Appointment.where((a) => a.bookingRef.eq(bookingRef)).first();
        if (existing)
            return existing;
        return db.orm.public.Appointment.create(createInput);
    }
    const slot1Start = new Date("2026-12-29T09:00:00.000Z");
    const slot1End = new Date("2026-12-29T09:20:00.000Z");
    const appt1 = await ensureAppointment("APT-2026-1001", {
        id: id(),
        bookingRef: "APT-2026-1001",
        branchId: centralBranch.id,
        patientId: patient1User.id,
        doctorId: doc1Profile.id,
        serviceId: consultService.id,
        slotStart: slot1Start,
        slotEnd: slot1End,
        slotLockKey: `${centralBranch.id}:${doc1Profile.id}:${slot1Start.toISOString()}`,
        status: "CHECKED_IN",
        notes: "Routine blood pressure and ECG review",
        updatedAt: now(),
    });
    const slot2Start = new Date("2026-12-29T10:00:00.000Z");
    const slot2End = new Date("2026-12-29T10:15:00.000Z");
    const appt2 = await ensureAppointment("APT-2026-1002", {
        id: id(),
        bookingRef: "APT-2026-1002",
        branchId: centralBranch.id,
        patientId: patient1User.id,
        doctorId: null,
        serviceId: cbcService.id,
        slotStart: slot2Start,
        slotEnd: slot2End,
        slotLockKey: `${centralBranch.id}:${cbcService.id}:${slot2Start.toISOString()}`,
        status: "CONFIRMED",
        notes: "Morning fasting blood draw",
        updatedAt: now(),
    });
    const slot3Start = new Date("2026-12-29T11:00:00.000Z");
    const slot3End = new Date("2026-12-29T11:15:00.000Z");
    const appt3 = await ensureAppointment("APT-2026-1003", {
        id: id(),
        bookingRef: "APT-2026-1003",
        branchId: northBranch.id,
        patientId: patient2User.id,
        doctorId: doc2Profile.id,
        serviceId: lipidService.id,
        slotStart: slot3Start,
        slotEnd: slot3End,
        slotLockKey: `${northBranch.id}:${doc2Profile.id}:${slot3Start.toISOString()}`,
        status: "COMPLETED",
        notes: "Annual lipid screening",
        updatedAt: now(),
    });
    const slot4Start = new Date("2026-12-29T09:30:00.000Z");
    const slot4End = new Date("2026-12-29T09:50:00.000Z");
    const appt4 = await ensureAppointment("APT-2026-1004", {
        id: id(),
        bookingRef: "APT-2026-1004",
        branchId: centralBranch.id,
        patientId: patient2User.id,
        doctorId: doc1Profile.id,
        serviceId: consultService.id,
        slotStart: slot4Start,
        slotEnd: slot4End,
        slotLockKey: `${centralBranch.id}:${doc1Profile.id}:${slot4Start.toISOString()}`,
        status: "IN_PROGRESS",
        notes: "Follow-up palpitation evaluation",
        updatedAt: now(),
    });
    const slot5Start = new Date("2026-12-29T13:00:00.000Z");
    const slot5End = new Date("2026-12-29T13:20:00.000Z");
    const appt5 = await ensureAppointment("APT-2026-1005", {
        id: id(),
        bookingRef: "APT-2026-1005",
        branchId: centralBranch.id,
        patientId: patient1User.id,
        doctorId: null,
        serviceId: hba1cService.id,
        slotStart: slot5Start,
        slotEnd: slot5End,
        slotLockKey: `${centralBranch.id}:${hba1cService.id}:${slot5Start.toISOString()}`,
        status: "PENDING",
        notes: "Quarterly glycemic control panel",
        updatedAt: now(),
    });
    const slot6Start = new Date("2026-12-29T14:00:00.000Z");
    const slot6End = new Date("2026-12-29T14:15:00.000Z");
    const appt6 = await ensureAppointment("APT-2026-1006", {
        id: id(),
        bookingRef: "APT-2026-1006",
        branchId: northBranch.id,
        patientId: patient1User.id,
        doctorId: null,
        serviceId: xrayService.id,
        slotStart: slot6Start,
        slotEnd: slot6End,
        slotLockKey: `${northBranch.id}:${xrayService.id}:${slot6Start.toISOString()}`,
        status: "CONFIRMED",
        notes: "Pre-clearance chest imaging",
        updatedAt: now(),
    });
    // 7. Live Queue entries (4 queue tokens)
    async function ensureQueueEntry(input) {
        const existing = await db.orm.public.Queue.where((q) => q.appointmentId.eq(input.appointmentId)).first();
        if (existing)
            return existing;
        return db.orm.public.Queue.create({
            id: id(),
            branchId: input.branchId,
            appointmentId: input.appointmentId,
            doctorId: input.doctorId,
            queueDate: input.queueDate,
            tokenNumber: input.tokenNumber,
            status: input.status,
            calledAt: input.calledAt ?? null,
            servedAt: input.servedAt ?? null,
            updatedAt: now(),
        });
    }
    const queueDate = new Date("2026-12-29T00:00:00.000Z");
    await ensureQueueEntry({
        branchId: centralBranch.id,
        appointmentId: appt1.id,
        doctorId: doc1Profile.id,
        queueDate,
        tokenNumber: 1,
        status: "CALLED",
        calledAt: new Date("2026-12-29T08:58:00.000Z"),
    });
    await ensureQueueEntry({
        branchId: centralBranch.id,
        appointmentId: appt4.id,
        doctorId: doc1Profile.id,
        queueDate,
        tokenNumber: 2,
        status: "IN_ROOM",
        calledAt: new Date("2026-12-29T09:25:00.000Z"),
    });
    await ensureQueueEntry({
        branchId: centralBranch.id,
        appointmentId: appt2.id,
        doctorId: null,
        queueDate,
        tokenNumber: 3,
        status: "WAITING",
    });
    await ensureQueueEntry({
        branchId: centralBranch.id,
        appointmentId: appt5.id,
        doctorId: null,
        queueDate,
        tokenNumber: 4,
        status: "WAITING",
    });
    // 8. Lab Samples (3 samples across statuses)
    async function ensureLabSample(input) {
        const existing = await db.orm.public.LabSample.where((s) => s.sampleCode.eq(input.sampleCode)).first();
        if (existing)
            return existing;
        return db.orm.public.LabSample.create({
            id: id(),
            sampleCode: input.sampleCode,
            branchId: input.branchId,
            appointmentId: input.appointmentId,
            patientId: input.patientId,
            serviceId: input.serviceId,
            collectedById: input.collectedById,
            sampleType: input.sampleType,
            status: input.status,
            receivedAt: input.receivedAt ?? null,
            completedAt: input.completedAt ?? null,
            updatedAt: now(),
        });
    }
    const sample1 = await ensureLabSample({
        sampleCode: "SMP-2026-5001",
        branchId: northBranch.id,
        appointmentId: appt3.id,
        patientId: patient2Profile.id,
        serviceId: lipidService.id,
        collectedById: labTechUser.id,
        sampleType: "Serum",
        status: "COMPLETED",
        receivedAt: new Date("2026-12-29T11:20:00.000Z"),
        completedAt: new Date("2026-12-29T14:00:00.000Z"),
    });
    const sample2 = await ensureLabSample({
        sampleCode: "SMP-2026-5002",
        branchId: centralBranch.id,
        appointmentId: appt2.id,
        patientId: patient1Profile.id,
        serviceId: cbcService.id,
        collectedById: labTechUser.id,
        sampleType: "EDTA Whole Blood",
        status: "PROCESSING",
        receivedAt: new Date("2026-12-29T10:25:00.000Z"),
    });
    await ensureLabSample({
        sampleCode: "SMP-2026-5003",
        branchId: centralBranch.id,
        appointmentId: appt5.id,
        patientId: patient1Profile.id,
        serviceId: hba1cService.id,
        collectedById: labTechUser.id,
        sampleType: "Whole Blood",
        status: "RECEIVED",
        receivedAt: new Date("2026-12-29T13:10:00.000Z"),
    });
    // 9. Reports (2 reports: PUBLISHED & PENDING_REVIEW)
    async function ensureReport(input) {
        const existing = await db.orm.public.Report.where((r) => r.reportNumber.eq(input.reportNumber)).first();
        if (existing)
            return existing;
        return db.orm.public.Report.create({
            id: id(),
            reportNumber: input.reportNumber,
            labSampleId: input.labSampleId,
            patientId: input.patientId,
            verifiedById: input.verifiedById,
            status: input.status,
            findings: input.findings,
            resultData: input.resultData,
            verifiedAt: input.verifiedAt ?? null,
            publishedAt: input.publishedAt ?? null,
            updatedAt: now(),
        });
    }
    await ensureReport({
        reportNumber: "RPT-2026-9001",
        labSampleId: sample1.id,
        patientId: patient2Profile.id,
        verifiedById: doc2User.id,
        status: "PUBLISHED",
        findings: "Total cholesterol and triglycerides within normal reference range.",
        resultData: {
            totalCholesterolMgDl: 178,
            ldlMgDl: 98,
            hdlMgDl: 62,
            triglyceridesMgDl: 90,
        },
        verifiedAt: new Date("2026-12-29T15:10:00.000Z"),
        publishedAt: new Date("2026-12-29T15:15:00.000Z"),
    });
    await ensureReport({
        reportNumber: "RPT-2026-9002",
        labSampleId: sample2.id,
        patientId: patient1Profile.id,
        verifiedById: null,
        status: "PENDING_REVIEW",
        findings: "Hemoglobin and white blood cell counts preliminary check.",
        resultData: {
            hemoglobinGDl: 14.8,
            wbcKUl: 6.4,
            plateletsKUl: 245,
        },
    });
    // 10. Payments (4 invoices across statuses)
    async function ensurePayment(input) {
        const existing = await db.orm.public.Payment.where((p) => p.invoiceNumber.eq(input.invoiceNumber)).first();
        if (existing)
            return existing;
        return db.orm.public.Payment.create({
            id: id(),
            invoiceNumber: input.invoiceNumber,
            branchId: input.branchId,
            appointmentId: input.appointmentId,
            patientId: input.patientId,
            amount: new BigNumber(input.amount),
            paidAmount: new BigNumber(input.paidAmount),
            currency: "USD",
            method: input.method,
            status: input.status,
            paidAt: input.paidAt ?? null,
            updatedAt: now(),
        });
    }
    await ensurePayment({
        invoiceNumber: "INV-2026-3001",
        branchId: centralBranch.id,
        appointmentId: appt1.id,
        patientId: patient1Profile.id,
        amount: "120.00",
        paidAmount: "120.00",
        method: "CARD",
        status: "PAID",
        paidAt: new Date("2026-12-29T08:45:00.000Z"),
    });
    await ensurePayment({
        invoiceNumber: "INV-2026-3002",
        branchId: northBranch.id,
        appointmentId: appt3.id,
        patientId: patient2Profile.id,
        amount: "75.00",
        paidAmount: "75.00",
        method: "CASH",
        status: "PAID",
        paidAt: new Date("2026-12-29T10:50:00.000Z"),
    });
    await ensurePayment({
        invoiceNumber: "INV-2026-3003",
        branchId: centralBranch.id,
        appointmentId: appt2.id,
        patientId: patient1Profile.id,
        amount: "45.00",
        paidAmount: "20.00",
        method: "CARD",
        status: "PARTIAL",
    });
    await ensurePayment({
        invoiceNumber: "INV-2026-3004",
        branchId: centralBranch.id,
        appointmentId: appt5.id,
        patientId: patient1Profile.id,
        amount: "55.00",
        paidAmount: "0.00",
        method: null,
        status: "PENDING",
    });
    // 11. Notifications (idempotent)
    async function ensureNotification(input) {
        const existingList = await db.orm.public.Notification.where((n) => n.userId.eq(input.userId)).all();
        if (existingList.some((n) => n.title === input.title))
            return;
        await db.orm.public.Notification.create({
            id: id(),
            userId: input.userId,
            channel: input.channel,
            title: input.title,
            message: input.message,
            isRead: input.isRead,
            readAt: input.isRead ? now() : null,
        });
    }
    await ensureNotification({
        userId: patient1User.id,
        channel: "IN_APP",
        title: "Queue Token #1 Called",
        message: "Please proceed to Cardiology Consultation Room at MedPulse Central.",
        isRead: false,
    });
    await ensureNotification({
        userId: patient1User.id,
        channel: "EMAIL",
        title: "CBC Specimen Received by Lab",
        message: "Sample SMP-2026-5002 has entered processing at MedPulse Central.",
        isRead: false,
    });
    await ensureNotification({
        userId: patient2User.id,
        channel: "IN_APP",
        title: "Lab Report RPT-2026-9001 Published",
        message: "Your lipid panel report has been verified and published.",
        isRead: false,
    });
    // 12. AuditLogs
    await db.orm.public.AuditLog.create({
        id: id(),
        actorId: receptionistUser.id,
        action: "CHECK_IN_APPOINTMENT",
        entityType: "Appointment",
        entityId: appt1.id,
        metadata: { bookingRef: appt1.bookingRef, tokenNumber: 1 },
        ipAddress: "127.0.0.1",
    });
    await db.orm.public.AuditLog.create({
        id: id(),
        actorId: labTechUser.id,
        action: "RECEIVE_LAB_SAMPLE",
        entityType: "LabSample",
        entityId: sample2.id,
        metadata: { sampleCode: sample2.sampleCode, status: sample2.status },
        ipAddress: "127.0.0.1",
    });
    await db.orm.public.AuditLog.create({
        id: id(),
        actorId: doc2User.id,
        action: "PUBLISH_REPORT",
        entityType: "Report",
        entityId: sample1.id,
        metadata: { reportNumber: "RPT-2026-9001" },
        ipAddress: "127.0.0.1",
    });
    console.log("Seed completed successfully with multi-branch & multi-entity dummy data. Admin:", adminUser.email, "Wellness package:", wellnessPackageService.code, "Imaging appt:", appt6.bookingRef);
}
seed()
    .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
})
    .finally(async () => {
    await db.close?.();
});
//# sourceMappingURL=seed.js.map