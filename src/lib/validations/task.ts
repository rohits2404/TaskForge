import { z } from "zod";

export const createTaskSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Use At Least 2 Characters")
        .max(140, "Use At Most 140 Characters"),
    statusKey: z.string().min(1),
});

export const updateTaskSchema = z.object({
    title: z
        .string()
        .trim()
        .min(2, "Use At Least 2 Characters")
        .max(140, "Use At Most 140 Characters")
        .optional(),
    description: z
        .string()
        .trim()
        .max(5000, "Keep It Under 5,000 Characters")
        .optional(),
    priority: z.enum(["URGENT", "HIGH", "MEDIUM", "LOW"]).optional(),
    assigneeId: z.string().nullable().optional(),
    dueDate: z.iso.date().nullable().optional(),
    labels: z.array(z.string().trim().min(1).max(24)).max(6).optional(),
});

export type TaskChanges = z.infer<typeof updateTaskSchema>;

export const commentSchema = z.object({
    body: z
        .string()
        .trim()
        .min(1, "Write Something First")
        .max(2000, "Keep Comments Under 2,000 Characters"),
});
