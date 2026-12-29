import crypto from "node:crypto";
import { db } from "../../prisma/db";
import { ApiError } from "../../utils/apiError";

export class BranchService {
  async listBranches(includeInactive = false) {
    const all = await db.orm.public.Branch.where((b) =>
      b.deletedAt.isNull(),
    ).all();

    return includeInactive ? all : all.filter((b) => b.isActive);
  }

  async getBranchById(id: string) {
    const branch = await db.orm.public.Branch.where((b) => b.id.eq(id)).first();

    if (!branch || branch.deletedAt) {
      throw ApiError.notFound("Branch not found");
    }

    return branch;
  }

  async createBranch(input: {
    code: string;
    name: string;
    address: string;
    city: string;
    phone: string;
    email?: string;
    isActive?: boolean;
  }) {
    const code = input.code.trim().toUpperCase();
    const existing = await db.orm.public.Branch.where((b) =>
      b.code.eq(code),
    ).first();

    if (existing) {
      throw ApiError.conflict(`Branch code '${code}' already exists`);
    }

    const now = new Date();
    return db.orm.public.Branch.create({
      id: crypto.randomUUID(),
      code,
      name: input.name.trim(),
      address: input.address.trim(),
      city: input.city.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim().toLowerCase() ?? null,
      isActive: input.isActive ?? true,
      updatedAt: now,
    });
  }

  async updateBranch(
    id: string,
    input: {
      name?: string;
      address?: string;
      city?: string;
      phone?: string;
      email?: string | null;
      isActive?: boolean;
    },
  ) {
    await this.getBranchById(id);

    const [updated] = await db.orm.public.Branch.where((b) =>
      b.id.eq(id),
    ).update({
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() } : {}),
      ...(input.city !== undefined ? { city: input.city.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.email !== undefined
        ? { email: input.email ? input.email.trim().toLowerCase() : null }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedAt: new Date(),
    });

    return updated;
  }
}

export const branchService = new BranchService();
