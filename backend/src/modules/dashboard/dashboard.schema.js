import { z } from "zod";
export const adminStatsQuerySchema = z.object({
    query: z.object({
        branchId: z.string().optional(),
    }),
});
//# sourceMappingURL=dashboard.schema.js.map