import type { User } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { parseStatus } from "@/lib/status";

async function findProject(organizationId: string, projectId?: string) {
    if (projectId) {
        const project = await db.project.findFirst({
            where: { id: projectId, organizationId },
            include: { owner: true },
        });
        if (project) {
            return project;
        }
    }
    return db.project.findFirst({
        where: { organizationId, status: { in: ["ACTIVE", "AT_RISK"] } },
        include: { owner: true },
        orderBy: { createdAt: "asc" },
    });
}

export async function getBoard(organizationId: string, projectId?: string) {
    const project = await findProject(organizationId, projectId);
    if (!project) {
        return null;
    }

    const tasks = await db.task.findMany({
        where: { projectId: project.id },
        include: {
            assignee: true,
            _count: {
                select: { activities: { where: { type: "COMMENTED" } } },
            },
        },
        orderBy: { position: "asc" },
    });

    const people = new Map<string, User>();
    for (const task of tasks) {
        if (task.assignee) {
            people.set(task.assignee.id, task.assignee);
        }
    }

    return {
        project,
        statuses: parseStatus(project.statuses),
        tasks,
        people: [...people.values()].sort((a, b) =>
            a.name.localeCompare(b.name),
        ),
    };
}

export type Board = NonNullable<Awaited<ReturnType<typeof getBoard>>>;
export type BoardTask = Board["tasks"][number];
