import { z } from "zod";

export const statusSchema = z.array(
    z.object({ key: z.string(), name: z.string(), color: z.string() }),
);

export type BoardStatus = z.infer<typeof statusSchema>[number];

export function parseStatus(value: unknown): BoardStatus[] {
    const result = statusSchema.safeParse(value);
    return result.success ? result.data : [];
}

export function formatTaskKey(prefix: string | null, number: number) {
    return `${prefix ?? "TF"}-${number}`;
}

export const defaultStatus: BoardStatus[] = [
    { key: "backlog", name: "Backlog", color: "#A1A1AA" },
    { key: "progress", name: "In Progress", color: "#2563EB" },
    { key: "review", name: "Review", color: "#9333EA" },
    { key: "done", name: "Done", color: "#16A34A" },
];
