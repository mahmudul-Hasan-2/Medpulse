import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import BigNumber from "bignumber.js";
import { db, getDb } from "./db";

type JsonScalar = string | number | boolean | null;
type JsonArray = JsonScalar[] | JsonObject[];
type JsonObject = { [key: string]: JsonValue };
type JsonValue = JsonScalar | JsonArray | JsonObject;

function id() {
  return crypto.randomUUID();
}

function now() {
  return new Date();
}

function asString(value: unknown, label = "id"): string {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  throw new Error(`Expected non-empty string for ${label}`);
}

type OrmCollections = {
  Branch: {
    upsert: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Specialty: {
    upsert: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  User: {
    where: (fn: (u: { email: { eq: (v: string) => unknown } }) => unknown) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  DoctorProfile: {
    upsert: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  PatientProfile: {
    upsert: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Service: {
    upsert: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Appointment: {
    where: (
      fn: (a: { bookingRef: { eq: (v: string) => unknown } }) => unknown,
    ) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Queue: {
    where: (
      fn: (q: { appointmentId: { eq: (v: string) => unknown } }) => unknown,
    ) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  LabSample: {
    where: (
      fn: (s: { sampleCode: { eq: (v: string) => unknown } }) => unknown,
    ) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Report: {
    where: (
      fn: (r: { reportNumber: { eq: (v: string) => unknown } }) => unknown,
    ) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Payment: {
    where: (
      fn: (p: { invoiceNumber: { eq: (v: string) => unknown } }) => unknown,
    ) => {
      first: () => Promise<Record<string, unknown> | null | undefined>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  Notification: {
    where: (fn: (n: { userId: { eq: (v: string) => unknown } }) => unknown) => {
      all: () => Promise<Array<Record<string, unknown>>>;
    };
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
  AuditLog: {
    create: (data: Record<string, unknown>) => Promise<Record<string, unknown>>;
  };
};

function getOrm(): OrmCollections {
  const rawDb = db as unknown as {
    orm?: { public?: Partial<OrmCollections> };
  };
  const pub = rawDb.orm?.public;
  if (!pub) {
    throw new Error("Database ORM public namespace is not initialized.");
  }
  return pub as OrmCollections;
}

async function seed() {
  await getDb();
  const orm = getOrm();

  const passwordHash = await bcrypt.hash("ChangeMe@123", 10);

  // 1. Branches (3 branches)
  const centralBranch = await orm.Branch.upsert({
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

  const northBranch = await orm.Branch.upsert({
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

  const westBranch = await orm.Branch.upsert({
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

  const centralBranchId = asString(centralBranch.id, "centralBranch.id");
  const northBranchId = asString(northBranch.id, "northBranch.id");
  const westBranchId = asString(westBranch.id, "westBranch.id");

  // 2. Specialties (4 specialties)
  const cardiology = await orm.Specialty.upsert({
    conflictOn: ["code"],
    create: {
      id: id(),
      code: "CARD",
      name: "Cardiology",
      description:
        "Heart rhythm, blood pressure, and cardiovascular diagnostics",
      updatedAt: now(),
    },
    update: {
      name: "Cardiology",
      updatedAt: now(),
    },
  });

  const pathology = await orm.Specialty.upsert({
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

  const radiology = await orm.Specialty.upsert({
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

  const generalMed = await orm.Specialty.upsert({
    conflictOn: ["code"],
    create: {
      id: id(),
      code: "GENM",
      name: "Internal & Preventive Medicine",
      description:
        "Routine health checkups, wellness packages, and metabolic care",
      updatedAt: now(),
    },
    update: {
      name: "Internal & Preventive Medicine",
      updatedAt: now(),
    },
  });

  const cardiologyId = asString(cardiology.id, "cardiology.id");
  const pathologyId = asString(pathology.id, "pathology.id");
  const radiologyId = asString(radiology.id, "radiology.id");
  const generalMedId = asString(generalMed.id, "generalMed.id");

  // 3. Users across all 5 roles
  async function ensureUser(input: {
    email: string;
    phone: string;
    fullName: string;
    role: "ADMIN" | "DOCTOR" | "RECEPTIONIST" | "LAB_TECH" | "PATIENT";
  }) {
    const existing = await orm.User.where((u) =>
      u.email.eq(input.email),
    ).first();
    if (existing) return existing;

    return orm.User.create({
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

  const adminUserId = asString(adminUser.id, "adminUser.id");
  const receptionistUserId = asString(
    receptionistUser.id,
    "receptionistUser.id",
  );
  const labTechUserId = asString(labTechUser.id, "labTechUser.id");
  const doc1UserId = asString(doc1User.id, "doc1User.id");
  const doc2UserId = asString(doc2User.id, "doc2User.id");
  const patient1UserId = asString(patient1User.id, "patient1User.id");
  const patient2UserId = asString(patient2User.id, "patient2User.id");

  // 4. Doctor & Patient Profiles
  const doc1Profile = await orm.DoctorProfile.upsert({
    conflictOn: ["userId"],
    create: {
      id: id(),
      userId: doc1UserId,
      branchId: centralBranchId,
      specialtyId: cardiologyId,
      licenseNumber: "MED-IL-88412",
      consultationFee: new BigNumber("120.00") as never,
      slotMinutes: 20,
      bio: "Board-certified cardiologist focusing on preventive care and ECG diagnostics.",
      isAvailable: true,
      updatedAt: now(),
    },
    update: {
      branchId: centralBranchId,
      specialtyId: cardiologyId,
      consultationFee: new BigNumber("120.00") as never,
      isAvailable: true,
      updatedAt: now(),
    },
  });

  const doc2Profile = await orm.DoctorProfile.upsert({
    conflictOn: ["userId"],
    create: {
      id: id(),
      userId: doc2UserId,
      branchId: northBranchId,
      specialtyId: pathologyId,
      licenseNumber: "MED-IL-91045",
      consultationFee: new BigNumber("95.00") as never,
      slotMinutes: 15,
      bio: "Consultant pathologist overseeing clinical chemistry and diagnostic panels.",
      isAvailable: true,
      updatedAt: now(),
    },
    update: {
      branchId: northBranchId,
      specialtyId: pathologyId,
      consultationFee: new BigNumber("95.00") as never,
      isAvailable: true,
      updatedAt: now(),
    },
  });

  const patient1Profile = await orm.PatientProfile.upsert({
    conflictOn: ["userId"],
    create: {
      id: id(),
      userId: patient1UserId,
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

  const patient2Profile = await orm.PatientProfile.upsert({
    conflictOn: ["userId"],
    create: {
      id: id(),
      userId: patient2UserId,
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

  const doc1ProfileId = asString(doc1Profile.id, "doc1Profile.id");
  const doc2ProfileId = asString(doc2Profile.id, "doc2Profile.id");
  const patient1ProfileId = asString(patient1Profile.id, "patient1Profile.id");
  const patient2ProfileId = asString(patient2Profile.id, "patient2Profile.id");

  // 5. Services
  async function ensureService(input: {
    branchId: string;
    specialtyId: string | null;
    code: string;
    name: string;
    category: "CONSULTATION" | "DIAGNOSTIC_TEST" | "IMAGING" | "HEALTH_PACKAGE";
    price: string;
    turnaroundHours: number;
    specimenType?: string;
  }) {
    return orm.Service.upsert({
      conflictOn: ["code"],
      create: {
        id: id(),
        branchId: input.branchId,
        specialtyId: input.specialtyId,
        code: input.code,
        name: input.name,
        category: input.category,
        price: new BigNumber(input.price) as never,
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
        price: new BigNumber(input.price) as never,
        turnaroundHours: input.turnaroundHours,
        specimenType: input.specimenType ?? null,
        isActive: true,
        updatedAt: now(),
      },
    });
  }

  const consultService = await ensureService({
    branchId: centralBranchId,
    specialtyId: cardiologyId,
    code: "SRV-CARD-CONS",
    name: "Cardiology Specialist Consultation",
    category: "CONSULTATION",
    price: "120.00",
    turnaroundHours: 1,
  });

  const cbcService = await ensureService({
    branchId: centralBranchId,
    specialtyId: pathologyId,
    code: "SRV-LAB-CBC",
    name: "Complete Blood Count (CBC) Panel",
    category: "DIAGNOSTIC_TEST",
    price: "45.00",
    turnaroundHours: 12,
    specimenType: "EDTA Whole Blood",
  });

  const hba1cService = await ensureService({
    branchId: centralBranchId,
    specialtyId: pathologyId,
    code: "SRV-LAB-HBA1C",
    name: "HbA1c & Fasting Glucose Panel",
    category: "DIAGNOSTIC_TEST",
    price: "55.00",
    turnaroundHours: 18,
    specimenType: "Whole Blood / Serum",
  });

  const lipidService = await ensureService({
    branchId: northBranchId,
    specialtyId: pathologyId,
    code: "SRV-LAB-LIPID",
    name: "Comprehensive Lipid & Metabolic Panel",
    category: "DIAGNOSTIC_TEST",
    price: "75.00",
    turnaroundHours: 24,
    specimenType: "Serum",
  });

  const xrayService = await ensureService({
    branchId: northBranchId,
    specialtyId: radiologyId,
    code: "SRV-IMG-XRAY",
    name: "Digital Chest X-Ray (PA View)",
    category: "IMAGING",
    price: "85.00",
    turnaroundHours: 6,
    specimenType: "Imaging Study",
  });

  const wellnessPackageService = await ensureService({
    branchId: westBranchId,
    specialtyId: generalMedId,
    code: "SRV-PKG-WELL",
    name: "Executive Preventive Wellness Checkup",
    category: "HEALTH_PACKAGE",
    price: "190.00",
    turnaroundHours: 24,
    specimenType: "Blood + Urine + ECG",
  });

  const consultServiceId = asString(consultService.id, "consultService.id");
  const cbcServiceId = asString(cbcService.id, "cbcService.id");
  const hba1cServiceId = asString(hba1cService.id, "hba1cService.id");
  const lipidServiceId = asString(lipidService.id, "lipidService.id");
  const xrayServiceId = asString(xrayService.id, "xrayService.id");
  const wellnessPackageCode = asString(
    wellnessPackageService.code,
    "wellnessPackageService.code",
  );

  // 6. Appointments
  async function ensureAppointment(
    bookingRef: string,
    createInput: Record<string, unknown>,
  ) {
    const existing = await orm.Appointment.where((a) =>
      a.bookingRef.eq(bookingRef),
    ).first();
    if (existing) return existing;
    return orm.Appointment.create(createInput);
  }

  const slot1Start = new Date("2026-12-29T09:00:00.000Z");
  const slot1End = new Date("2026-12-29T09:20:00.000Z");
  const appt1 = await ensureAppointment("APT-2026-1001", {
    id: id(),
    bookingRef: "APT-2026-1001",
    branchId: centralBranchId,
    patientId: patient1UserId,
    doctorId: doc1ProfileId,
    serviceId: consultServiceId,
    slotStart: slot1Start,
    slotEnd: slot1End,
    slotLockKey: `${centralBranchId}:${doc1ProfileId}:${slot1Start.toISOString()}`,
    status: "CHECKED_IN",
    notes: "Routine blood pressure and ECG review",
    updatedAt: now(),
  });

  const slot2Start = new Date("2026-12-29T10:00:00.000Z");
  const slot2End = new Date("2026-12-29T10:15:00.000Z");
  const appt2 = await ensureAppointment("APT-2026-1002", {
    id: id(),
    bookingRef: "APT-2026-1002",
    branchId: centralBranchId,
    patientId: patient1UserId,
    doctorId: null,
    serviceId: cbcServiceId,
    slotStart: slot2Start,
    slotEnd: slot2End,
    slotLockKey: `${centralBranchId}:${cbcServiceId}:${slot2Start.toISOString()}`,
    status: "CONFIRMED",
    notes: "Morning fasting blood draw",
    updatedAt: now(),
  });

  const slot3Start = new Date("2026-12-29T11:00:00.000Z");
  const slot3End = new Date("2026-12-29T11:15:00.000Z");
  const appt3 = await ensureAppointment("APT-2026-1003", {
    id: id(),
    bookingRef: "APT-2026-1003",
    branchId: northBranchId,
    patientId: patient2UserId,
    doctorId: doc2ProfileId,
    serviceId: lipidServiceId,
    slotStart: slot3Start,
    slotEnd: slot3End,
    slotLockKey: `${northBranchId}:${doc2ProfileId}:${slot3Start.toISOString()}`,
    status: "COMPLETED",
    notes: "Annual lipid screening",
    updatedAt: now(),
  });

  const slot4Start = new Date("2026-12-29T09:30:00.000Z");
  const slot4End = new Date("2026-12-29T09:50:00.000Z");
  const appt4 = await ensureAppointment("APT-2026-1004", {
    id: id(),
    bookingRef: "APT-2026-1004",
    branchId: centralBranchId,
    patientId: patient2UserId,
    doctorId: doc1ProfileId,
    serviceId: consultServiceId,
    slotStart: slot4Start,
    slotEnd: slot4End,
    slotLockKey: `${centralBranchId}:${doc1ProfileId}:${slot4Start.toISOString()}`,
    status: "IN_PROGRESS",
    notes: "Follow-up palpitation evaluation",
    updatedAt: now(),
  });

  const slot5Start = new Date("2026-12-29T13:00:00.000Z");
  const slot5End = new Date("2026-12-29T13:20:00.000Z");
  const appt5 = await ensureAppointment("APT-2026-1005", {
    id: id(),
    bookingRef: "APT-2026-1005",
    branchId: centralBranchId,
    patientId: patient1UserId,
    doctorId: null,
    serviceId: hba1cServiceId,
    slotStart: slot5Start,
    slotEnd: slot5End,
    slotLockKey: `${centralBranchId}:${hba1cServiceId}:${slot5Start.toISOString()}`,
    status: "PENDING",
    notes: "Quarterly glycemic control panel",
    updatedAt: now(),
  });

  const slot6Start = new Date("2026-12-29T14:00:00.000Z");
  const slot6End = new Date("2026-12-29T14:15:00.000Z");
  const appt6 = await ensureAppointment("APT-2026-1006", {
    id: id(),
    bookingRef: "APT-2026-1006",
    branchId: northBranchId,
    patientId: patient1UserId,
    doctorId: null,
    serviceId: xrayServiceId,
    slotStart: slot6Start,
    slotEnd: slot6End,
    slotLockKey: `${northBranchId}:${xrayServiceId}:${slot6Start.toISOString()}`,
    status: "CONFIRMED",
    notes: "Pre-clearance chest imaging",
    updatedAt: now(),
  });

  const appt1Id = asString(appt1.id, "appt1.id");
  const appt2Id = asString(appt2.id, "appt2.id");
  const appt3Id = asString(appt3.id, "appt3.id");
  const appt4Id = asString(appt4.id, "appt4.id");
  const appt5Id = asString(appt5.id, "appt5.id");
  const appt1BookingRef = asString(appt1.bookingRef, "appt1.bookingRef");
  const appt6BookingRef = asString(appt6.bookingRef, "appt6.bookingRef");

  // 7. Live Queue entries
  async function ensureQueueEntry(input: {
    branchId: string;
    appointmentId: string;
    doctorId: string | null;
    queueDate: Date;
    tokenNumber: number;
    status: "WAITING" | "CALLED" | "IN_ROOM" | "SERVED" | "SKIPPED";
    calledAt?: Date | null;
    servedAt?: Date | null;
  }) {
    const existing = await orm.Queue.where((q) =>
      q.appointmentId.eq(input.appointmentId),
    ).first();
    if (existing) return existing;

    return orm.Queue.create({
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
    branchId: centralBranchId,
    appointmentId: appt1Id,
    doctorId: doc1ProfileId,
    queueDate,
    tokenNumber: 1,
    status: "CALLED",
    calledAt: new Date("2026-12-29T08:58:00.000Z"),
  });

  await ensureQueueEntry({
    branchId: centralBranchId,
    appointmentId: appt4Id,
    doctorId: doc1ProfileId,
    queueDate,
    tokenNumber: 2,
    status: "IN_ROOM",
    calledAt: new Date("2026-12-29T09:25:00.000Z"),
  });

  await ensureQueueEntry({
    branchId: centralBranchId,
    appointmentId: appt2Id,
    doctorId: null,
    queueDate,
    tokenNumber: 3,
    status: "WAITING",
  });

  await ensureQueueEntry({
    branchId: centralBranchId,
    appointmentId: appt5Id,
    doctorId: null,
    queueDate,
    tokenNumber: 4,
    status: "WAITING",
  });

  // 8. Lab Samples
  async function ensureLabSample(input: {
    sampleCode: string;
    branchId: string;
    appointmentId: string;
    patientId: string;
    serviceId: string;
    collectedById: string | null;
    sampleType: string;
    status:
      | "COLLECTED"
      | "IN_TRANSIT"
      | "RECEIVED"
      | "PROCESSING"
      | "COMPLETED"
      | "REJECTED";
    receivedAt?: Date | null;
    completedAt?: Date | null;
  }) {
    const existing = await orm.LabSample.where((s) =>
      s.sampleCode.eq(input.sampleCode),
    ).first();
    if (existing) return existing;

    return orm.LabSample.create({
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
    branchId: northBranchId,
    appointmentId: appt3Id,
    patientId: patient2ProfileId,
    serviceId: lipidServiceId,
    collectedById: labTechUserId,
    sampleType: "Serum",
    status: "COMPLETED",
    receivedAt: new Date("2026-12-29T11:20:00.000Z"),
    completedAt: new Date("2026-12-29T14:00:00.000Z"),
  });

  const sample2 = await ensureLabSample({
    sampleCode: "SMP-2026-5002",
    branchId: centralBranchId,
    appointmentId: appt2Id,
    patientId: patient1ProfileId,
    serviceId: cbcServiceId,
    collectedById: labTechUserId,
    sampleType: "EDTA Whole Blood",
    status: "PROCESSING",
    receivedAt: new Date("2026-12-29T10:25:00.000Z"),
  });

  await ensureLabSample({
    sampleCode: "SMP-2026-5003",
    branchId: centralBranchId,
    appointmentId: appt5Id,
    patientId: patient1ProfileId,
    serviceId: hba1cServiceId,
    collectedById: labTechUserId,
    sampleType: "Whole Blood",
    status: "RECEIVED",
    receivedAt: new Date("2026-12-29T13:10:00.000Z"),
  });

  const sample1Id = asString(sample1.id, "sample1.id");
  const sample2Id = asString(sample2.id, "sample2.id");
  const sample2Code = asString(sample2.sampleCode, "sample2.sampleCode");
  const sample2Status = asString(sample2.status, "sample2.status");

  // 9. Reports
  async function ensureReport(input: {
    reportNumber: string;
    labSampleId: string;
    patientId: string;
    verifiedById: string | null;
    status: "DRAFT" | "PENDING_REVIEW" | "VERIFIED" | "PUBLISHED";
    findings: string;
    resultData: JsonObject;
    verifiedAt?: Date | null;
    publishedAt?: Date | null;
  }) {
    const existing = await orm.Report.where((r) =>
      r.reportNumber.eq(input.reportNumber),
    ).first();
    if (existing) return existing;

    return orm.Report.create({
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
    labSampleId: sample1Id,
    patientId: patient2ProfileId,
    verifiedById: doc2UserId,
    status: "PUBLISHED",
    findings:
      "Total cholesterol and triglycerides within normal reference range.",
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
    labSampleId: sample2Id,
    patientId: patient1ProfileId,
    verifiedById: null,
    status: "PENDING_REVIEW",
    findings: "Hemoglobin and white blood cell counts preliminary check.",
    resultData: {
      hemoglobinGDl: 14.8,
      wbcKUl: 6.4,
      plateletsKUl: 245,
    },
  });

  // 10. Payments
  async function ensurePayment(input: {
    invoiceNumber: string;
    branchId: string;
    appointmentId: string;
    patientId: string;
    amount: string;
    paidAmount: string;
    method: string | null;
    status: "PENDING" | "PARTIAL" | "PAID" | "REFUNDED" | "FAILED";
    paidAt?: Date | null;
  }) {
    const existing = await orm.Payment.where((p) =>
      p.invoiceNumber.eq(input.invoiceNumber),
    ).first();
    if (existing) return existing;

    return orm.Payment.create({
      id: id(),
      invoiceNumber: input.invoiceNumber,
      branchId: input.branchId,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      amount: new BigNumber(input.amount) as never,
      paidAmount: new BigNumber(input.paidAmount) as never,
      currency: "USD",
      method: input.method,
      status: input.status,
      paidAt: input.paidAt ?? null,
      updatedAt: now(),
    });
  }

  await ensurePayment({
    invoiceNumber: "INV-2026-3001",
    branchId: centralBranchId,
    appointmentId: appt1Id,
    patientId: patient1ProfileId,
    amount: "120.00",
    paidAmount: "120.00",
    method: "CARD",
    status: "PAID",
    paidAt: new Date("2026-12-29T08:45:00.000Z"),
  });

  await ensurePayment({
    invoiceNumber: "INV-2026-3002",
    branchId: northBranchId,
    appointmentId: appt3Id,
    patientId: patient2ProfileId,
    amount: "75.00",
    paidAmount: "75.00",
    method: "CASH",
    status: "PAID",
    paidAt: new Date("2026-12-29T10:50:00.000Z"),
  });

  await ensurePayment({
    invoiceNumber: "INV-2026-3003",
    branchId: centralBranchId,
    appointmentId: appt2Id,
    patientId: patient1ProfileId,
    amount: "45.00",
    paidAmount: "20.00",
    method: "CARD",
    status: "PARTIAL",
  });

  await ensurePayment({
    invoiceNumber: "INV-2026-3004",
    branchId: centralBranchId,
    appointmentId: appt5Id,
    patientId: patient1ProfileId,
    amount: "55.00",
    paidAmount: "0.00",
    method: null,
    status: "PENDING",
  });

  // 11. Notifications (idempotent)
  async function ensureNotification(input: {
    userId: string;
    channel: "IN_APP" | "EMAIL" | "SMS";
    title: string;
    message: string;
    isRead: boolean;
  }) {
    const existingList = await orm.Notification.where((n) =>
      n.userId.eq(input.userId),
    ).all();
    if (existingList.some((n) => n.title === input.title)) return;

    await orm.Notification.create({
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
    userId: patient1UserId,
    channel: "IN_APP",
    title: "Queue Token #1 Called",
    message:
      "Please proceed to Cardiology Consultation Room at MedPulse Central.",
    isRead: false,
  });

  await ensureNotification({
    userId: patient1UserId,
    channel: "EMAIL",
    title: "CBC Specimen Received by Lab",
    message: "Sample SMP-2026-5002 has entered processing at MedPulse Central.",
    isRead: false,
  });

  await ensureNotification({
    userId: patient2UserId,
    channel: "IN_APP",
    title: "Lab Report RPT-2026-9001 Published",
    message: "Your lipid panel report has been verified and published.",
    isRead: false,
  });

  // 12. AuditLogs
  await orm.AuditLog.create({
    id: id(),
    actorId: receptionistUserId,
    action: "CHECK_IN_APPOINTMENT",
    entityType: "Appointment",
    entityId: appt1Id,
    metadata: { bookingRef: appt1BookingRef, tokenNumber: 1 },
    ipAddress: "127.0.0.1",
  });

  await orm.AuditLog.create({
    id: id(),
    actorId: labTechUserId,
    action: "RECEIVE_LAB_SAMPLE",
    entityType: "LabSample",
    entityId: sample2Id,
    metadata: { sampleCode: sample2Code, status: sample2Status },
    ipAddress: "127.0.0.1",
  });

  await orm.AuditLog.create({
    id: id(),
    actorId: doc2UserId,
    action: "PUBLISH_REPORT",
    entityType: "Report",
    entityId: sample1Id,
    metadata: { reportNumber: "RPT-2026-9001" },
    ipAddress: "127.0.0.1",
  });

  console.log(
    "Seed completed successfully with multi-branch & multi-entity dummy data. Admin:",
    adminUser.email,
    "Wellness package:",
    wellnessPackageCode,
    "Imaging appt:",
    appt6BookingRef,
  );
  void adminUserId;
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    const closeFn = (db as unknown as { close?: () => Promise<void> }).close;
    await closeFn?.();
  });
