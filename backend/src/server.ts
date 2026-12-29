import "dotenv/config";

const isVercelRuntime = Boolean(
  process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_URL,
);

const normalizedNodeEnv = (process.env.NODE_ENV ?? "").trim().toLowerCase();
const allowedNodeEnvs = new Set(["development", "test", "production"]);

if (!allowedNodeEnvs.has(normalizedNodeEnv)) {
  process.env.NODE_ENV = isVercelRuntime ? "production" : "development";
} else {
  process.env.NODE_ENV = normalizedNodeEnv;
}

import http from "node:http";
import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { apiRateLimiter } from "./middleware/rateLimiter";
import { appointmentRouter } from "./modules/appointments/appointment.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { branchRouter } from "./modules/branches/branch.routes";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes";
import { doctorRouter } from "./modules/doctors/doctor.routes";
import { labRouter } from "./modules/lab/lab.routes";
import { notificationRouter } from "./modules/notifications/notification.routes";
import { paymentRouter } from "./modules/payments/payment.routes";
import { queueRouter } from "./modules/queue/queue.routes";
import { db, getDb } from "./prisma/db";
import { createSocketServer } from "./sockets";

const app = express();
const httpServer = http.createServer(app);
const io = createSocketServer(httpServer);

app.set("io", io);

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", async (_req: Request, _res: Response, next) => {
  try {
    await getDb();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api", apiRateLimiter);

app.get("/health", async (_req: Request, res: Response, next) => {
  try {
    const database = await getDb();
    const branchCollection = (
      database as unknown as {
        orm?: {
          public?: {
            Branch?: {
              where: (
                fn: (b: {
                  isActive?: { eq?: (val: boolean) => unknown };
                }) => unknown,
              ) => {
                all: () => Promise<unknown[]>;
              };
            };
          };
        };
      }
    ).orm?.public?.Branch;

    if (!branchCollection) {
      throw new Error("Branch ORM model is not available.");
    }

    const branches = await branchCollection
      .where((b) => b.isActive?.eq?.(true))
      .all();

    res.status(200).json({
      success: true,
      status: "ok",
      service: "medpulse-backend",
      activeBranches: branches.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", authRouter);
app.use("/api/branches", branchRouter);
app.use("/api/doctors", doctorRouter);
app.use("/api/appointments", appointmentRouter);
app.use("/api/queue", queueRouter);
app.use("/api/lab", labRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/dashboard", dashboardRouter);

app.use(notFoundHandler);
app.use(errorHandler);

if (!isVercelRuntime) {
  httpServer.listen(env.PORT, () => {
    console.log(
      `MedPulse backend running on http://localhost:${env.PORT} (${env.NODE_ENV})`,
    );
  });
}

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Closing server connections...`);
  io.close();
  if (httpServer.listening) {
    httpServer.close(async () => {
      await db.close?.();
      process.exit(0);
    });
  } else {
    await db.close?.();
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

export { app, httpServer, io };
export default app;
