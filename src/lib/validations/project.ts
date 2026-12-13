import { z } from "zod";

export const createProjectSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Use At Least 2 Characters")
        .max(60, "Use At Most 60 Characters"),
    client: z.string().trim().max(60, "Use At Most 60 Characters"),
});

export const updateProjectSchema = z.object({
    status: z.enum(["ACTIVE", "AT_RISK", "PAUSED", "COMPLETED"]),
    dueDate: z.union([z.iso.date("Pick A Valid Date"), z.literal("")]),
});
