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
    const existing = await this.getBranchById(id);

    const patch = {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.address !== undefined ? { address: input.address.trim() } : {}),
      ...(input.city !== undefined ? { city: input.city.trim() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.email !== undefined
        ? { email: input.email ? input.email.trim().toLowerCase() : null }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedAt: new Date(),
    };

    const branchCollection = db.orm.public.Branch as unknown as {
      where: (fn: (b: { id: { eq: (val: string) => unknown } }) => unknown) => {
        update?: (data: Record<string, unknown>) => Promise<unknown>;
        updateFirst?: (data: Record<string, unknown>) => Promise<unknown>;
      };
    };

    const filteredBranch = branchCollection.where((b) => b.id.eq(id));
    const rawUpdated =
      typeof filteredBranch.updateFirst === "function"
        ? await filteredBranch.updateFirst(patch)
        : typeof filteredBranch.update === "function"
          ? await filteredBranch.update(patch)
          : null;

    if (rawUpdated && typeof rawUpdated === "object") {
      if (
        Array.isArray(rawUpdated) &&
        rawUpdated[0] &&
        typeof rawUpdated[0] === "object"
      ) {
        return { ...existing, ...(rawUpdated[0] as Record<string, unknown>) };
      }
      return { ...existing, ...(rawUpdated as Record<string, unknown>) };
    }

    return { ...existing, ...patch };
  }
}

export const branchService = new BranchService();
