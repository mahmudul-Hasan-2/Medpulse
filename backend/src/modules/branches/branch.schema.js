import { z } from "zod";
export const createBranchSchema = z.object({
    body: z.object({
        code: z.string().min(2).max(20),
        name: z.string().min(2).max(150),
        address: z.string().min(3).max(255),
        city: z.string().min(2).max(100),
        phone: z.string().min(5).max(30),
        email: z.string().email().optional(),
        isActive: z.boolean().optional().default(true),
    }),
});
export const updateBranchSchema = z.object({
    params: z.object({
        id: z.string().min(1),
    }),
    body: z.object({
        name: z.string().min(2).max(150).optional(),
        address: z.string().min(3).max(255).optional(),
        city: z.string().min(2).max(100).optional(),
        phone: z.string().min(5).max(30).optional(),
        email: z.string().email().nullable().optional(),
        isActive: z.boolean().optional(),
    }),
});
//# sourceMappingURL=branch.schema.js.map