# MedPulse — Multi-Branch Healthcare & Diagnostic Center Management System

MedPulse coordinates multi-branch outpatient appointment scheduling, live waiting room queues, diagnostic lab workflows, role-based access control (RBAC), and branch-aware billing for healthcare and diagnostic centers.

- **Repository:** `https://github.com/mahmudul-Hasan-2/Medpulse`
- **Live Frontend:** `https://medpulse-frontend-pi.vercel.app/`
- **Live Backend API:** `https://medpulse-backend-mu.vercel.app/`

## Features

- **Multi-Branch Support:** Scope schedules, queues, lab orders, invoices, and dashboard metrics per branch (`branchId`), with cross-branch oversight for administrators.
- **Role-Based Access Control (RBAC):** Dedicated permissions and views across `PATIENT`, `DOCTOR`, `RECEPTIONIST`, `LAB_TECH`, and `ADMIN`.
- **Conflict-Free Appointment Booking:** Combines mutex locking and unique slot constraints to prevent double-booking under concurrent requests.
- **Live Waiting Room Queue:** Real-time queue progression, token updates, and status broadcasts powered by Socket.io.
- **Diagnostic Lab Workflow:** Tracks diagnostic orders across stages (`specimen` → `report` → `verification` → `notification`).
- **Billing & Branch-Filterable Dashboards:** Itemized charges, payment status tracking, and branch-filterable operational and billing summaries.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/UI, Zustand, Socket.io-client
- **Backend:** Node.js, Express, TypeScript, Prisma 8, PostgreSQL, Socket.io, Zod, JWT

## Architecture Overview

```text
Next.js 14 (App Router + Zustand + Socket.io-client)
   │  REST (HTTPS + Bearer JWT) & WebSockets (Socket.io)
   ▼
Express API + Zod Validation + RBAC Middleware + Booking Mutex
   │
   ├──▶ Prisma 8 ──▶ PostgreSQL (Branches, Users, Unique Slot Locks, Lab Orders, Billing)
   └──▶ Socket.io Rooms (Real-time waiting room & lab status updates)
```

- **Double-Booking Prevention:** Slot booking pairs concurrency locking (mutex) with unique slot/time-window enforcement so simultaneous requests cannot claim the same slot.
- **Real-Time Sync:** Queue check-ins, token progression, and lab stage updates emit Socket.io events to keep active screens synchronized.

## Setup & Run Instructions (Local)

### Prerequisites

- **Node.js** 20+ and **npm** (or **pnpm**)
- **PostgreSQL** 15+

### 1. Clone and Install Dependencies

```bash
git clone [https://github.com/mahmudul-Hasan-2/Medpulse.git](https://github.com/mahmudul-Hasan-2/Medpulse.git)
cd Medpulse
```

Install dependencies in your backend and frontend directories (adjust folder names if your repo uses `server`/`client` or `backend`/`frontend`):

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local` for Next.js) and populate the required variables.

### 3. Run Prisma Migrations & Seed Data

```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

### 4. Start Development Servers

```bash
# Terminal 1 — Backend API & Socket.io server
cd backend && npm run dev
```

```bash
# Terminal 2 — Next.js Frontend
cd frontend && npm run dev
```

## Demo Credentials

Seeded accounts for testing each role (update passwords before any public production use):

| Role           | Email                          | Password        | Scope                                                       |
| :------------- | :----------------------------- | :-------------- | :---------------------------------------------------------- |
| `ADMIN`        | `admin@medpulse.health`        | `MedPulse@2026` | All branches, users, cross-branch billing & metrics         |
| `DOCTOR`       | `dr.rahman@medpulse.health`    | `MedPulse@2026` | Branch queue, consultations, lab orders/reviews             |
| `RECEPTIONIST` | `desk.dhaka@medpulse.health`   | `MedPulse@2026` | Slot booking, check-ins, live queue & billing               |
| `LAB_TECH`     | `lab.dhaka@medpulse.health`    | `MedPulse@2026` | Specimen intake, report entry, verification & notifications |
| `PATIENT`      | `patient.demo@medpulse.health` | `MedPulse@2026` | Personal appointments, queue tracking, reports & invoices   |
