import { z } from "zod";
export declare const createNotificationSchema: z.ZodObject<{
    body: z.ZodObject<{
        userId: z.ZodString;
        channel: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
            IN_APP: "IN_APP";
            EMAIL: "EMAIL";
            SMS: "SMS";
            PUSH: "PUSH";
        }>>>;
        title: z.ZodString;
        message: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=notification.schema.d.ts.map