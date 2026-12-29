# MedPulse — Healthcare & Diagnostic Center Management System

MedPulse is a multi-branch SaaS platform for clinics and diagnostic centers built with **Next.js 14 (App Router)**, **Node.js**, **Express**, **TypeScript**, **Prisma 8 (`@prisma/orm-postgres`)**, **PostgreSQL**, and **Socket.io**.

## Features

- **Authentication & RBAC:** JWT access/refresh tokens with role-based access control (`PATIENT`, `DOCTOR`, `RECEPTIONIST`, `LAB_TECH`, `ADMIN`).
- **Branch & Doctor Management:** Multi-branch directory, specialist profiles, consultation fees, availability toggles, and dynamic slot generation.
- **Conflict-Free Appointment Booking:** Keyed slot mutex + unique slot lock keys to prevent double booking under concurrent requests.
- **Live Waiting Room Queue:** Token issuance, patient check-in, room calls, and real-time updates over Socket.io (`queue:branch:<branchId>`).
- **Diagnostic Lab & Report Workflow:** Specimen collection/processing status updates, report uploads, doctor verification/publishing, and instant patient notifications.
- **Billing & Dashboards:** Payment recording with `BigNumber` precision, patient portal overview, and branch-filterable admin KPIs.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, Zustand, Axios, `socket.io-client`, `next-themes`.
- **Backend:** Node.js, Express, TypeScript, Zod, `jsonwebtoken`, `bcryptjs`, `bignumber.js`, `helmet`, `cors`, `express-rate-limit`, Socket.io.
- **Database & ORM:** PostgreSQL, Prisma 8 (`@prisma/orm-postgres`).

## Step-by-Step Setup

### 1. Clone & Install Dependencies

```powershell
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```
