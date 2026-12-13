import { db } from "@/lib/db";

export async function getTaskDetail(
    organizationId: string,
    taskPrefix: string | null,
    key: string,
) {
    const [prefix, numberText] = key.toUpperCase().split("-");
    const number = Number(numberText);
    if (prefix !== (taskPrefix ?? "TF") || !Number.isInteger(number)) {
        return null;
    }

    return db.task.findUnique({
        where: { organizationId_number: { organizationId, number } },
        include: {
            project: true,
            assignee: true,
            activities: {
                where: { type: "COMMENTED" },
                include: { actor: true },
                orderBy: { createdAt: "asc" },
            },
        },
    });
}

export type TaskDetail = NonNullable<Awaited<ReturnType<typeof getTaskDetail>>>;

export async function getTaskHistory(taskId: string) {
    return db.activity.findMany({
        where: { taskId, type: { not: "COMMENTED" } },
        include: { actor: true },
        orderBy: { createdAt: "desc" },
    });
}

export type TaskHistoryItem = Awaited<
    ReturnType<typeof getTaskHistory>
>[number];
