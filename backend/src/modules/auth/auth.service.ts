import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  type UserRole,
} from "../../utils/jwt";

export interface RegisterInput {
  email: string;
  phone?: string;
  password: string;
  fullName: string;
  role?: UserRole;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function sanitizeUser(user: {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function parseSafeDate(input?: string): Date {
  if (!input) return new Date("1995-01-01T00:00:00.000Z");
  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime())
    ? new Date("1995-01-01T00:00:00.000Z")
    : parsed;
}

export class AuthService {
  async register(input: RegisterInput) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const existingByEmail = await db.orm.public.User.where((u) =>
      u.email.eq(normalizedEmail),
    ).first();

    if (existingByEmail) {
      throw ApiError.conflict("An account with this email already exists");
    }

    if (input.phone) {
      const existingByPhone = await db.orm.public.User.where((u) =>
        u.phone.eq(input.phone.trim()),
      ).first();

      if (existingByPhone) {
        throw ApiError.conflict(
          "An account with this phone number already exists",
        );
      }
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const now = new Date();
    const role: UserRole = input.role ?? "PATIENT";

    const createdUser = await db.orm.public.User.create({
      id: crypto.randomUUID(),
      email: normalizedEmail,
      phone: input.phone?.trim() ?? null,
      passwordHash,
      fullName: input.fullName.trim(),
      role,
      isActive: true,
      updatedAt: now,
    });

    if (role === "PATIENT") {
      const mrnSuffix = crypto.randomInt(1000, 9999);
      await db.orm.public.PatientProfile.create({
        id: crypto.randomUUID(),
        userId: createdUser.id,
        medicalRecordNo: `MRN-${now.getUTCFullYear()}-${mrnSuffix}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`,
        dateOfBirth: parseSafeDate(input.dateOfBirth),
        gender: input.gender ?? "Not specified",
        bloodGroup: input.bloodGroup ?? null,
        updatedAt: now,
      });
    }

    const tokenPayload = {
      sub: createdUser.id,
      email: createdUser.email,
      role: createdUser.role,
    };

    return {
      user: sanitizeUser(createdUser),
      accessToken: signAccessToken(tokenPayload),
      refreshToken: signRefreshToken(tokenPayload),
    };
  }

  async login(input: LoginInput) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const user = await db.orm.public.User.where((u) =>
      u.email.eq(normalizedEmail),
    ).first();

    if (!user || user.deletedAt) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    if (!user.isActive) {
      throw ApiError.forbidden("Account is deactivated");
    }

    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const now = new Date();
    let activeUser = user;

    try {
      const userModel = db.orm.public.User as unknown as {
        where?: (fn: (u: typeof user) => unknown) => {
          update?: (data: Record<string, unknown>) => Promise<(typeof user)[]>;
        };
      };
      const updatedList = await userModel
        .where?.((u) => u.id.eq(user.id))
        ?.update?.({
          lastLoginAt: now,
          updatedAt: now,
        });

      if (Array.isArray(updatedList) && updatedList[0]) {
        activeUser = updatedList[0];
      } else {
        activeUser = {
          ...user,
          lastLoginAt: now,
          updatedAt: now,
        };
      }
    } catch {
      activeUser = {
        ...user,
        lastLoginAt: now,
        updatedAt: now,
      };
    }

    const tokenPayload = {
      sub: activeUser.id,
      email: activeUser.email,
      role: activeUser.role,
    };

    return {
      user: sanitizeUser(activeUser),
      accessToken: signAccessToken(tokenPayload),
      refreshToken: signRefreshToken(tokenPayload),
    };
  }

  async refresh(refreshToken: string) {
    const decoded = verifyRefreshToken(refreshToken);

    const user = await db.orm.public.User.where((u) =>
      u.id.eq(decoded.sub),
    ).first();

    if (!user || user.deletedAt || !user.isActive) {
      throw ApiError.unauthorized("User account is no longer active");
    }

    const tokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      user: sanitizeUser(user),
      accessToken: signAccessToken(tokenPayload),
      refreshToken: signRefreshToken(tokenPayload),
    };
  }

  async me(userId: string) {
    const user = await db.orm.public.User.where((u) => u.id.eq(userId)).first();

    if (!user || user.deletedAt) {
      throw ApiError.notFound("User not found");
    }

    return sanitizeUser(user);
  }
}

export const authService = new AuthService();
