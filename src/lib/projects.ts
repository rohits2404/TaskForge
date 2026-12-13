import type { Prisma, ProjectStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const statusFilters: Record<string, ProjectStatus> = {
    active: "ACTIVE",
    risk: "AT_RISK",
    paused: "PAUSED",
    done: "COMPLETED",
    archived: "ARCHIVED",
};

export type ProjectFilters = {
    query?: string;
    status?: string;
    owner?: string;
};

export async function getProjects(
    organizationId: string,
    filters: ProjectFilters = {},
) {
    const where: Prisma.ProjectWhereInput = {
        organizationId,
        status: { not: "ARCHIVED" },
    };
    if (filters.status && statusFilters[filters.status]) {
        where.status = statusFilters[filters.status];
    }
    if (filters.owner) {
        where.ownerId = filters.owner;
    }
    if (filters.query) {
        where.OR = [
            { name: { contains: filters.query, mode: "insensitive" } },
            { client: { contains: filters.query, mode: "insensitive" } },
        ];
    }

    const projects = await db.project.findMany({
        where,
        include: {
            owner: true,
            tasks: { select: { completedAt: true } },
        },
        orderBy: { createdAt: "asc" },
    });

    return projects.map((project) => {
        const doneTasks = project.tasks.filter(
            (task) => task.completedAt,
        ).length;
        const totalTasks = project.tasks.length;
        return {
            ...project,
            doneTasks,
            totalTasks,
            progress:
                totalTasks === 0
                    ? 0
                    : Math.round((doneTasks / totalTasks) * 100),
        };
    });
}

export type ProjectRow = Awaited<ReturnType<typeof getProjects>>[number];

export async function countActiveProjects(organizationId: string) {
    return db.project.count({
        where: { organizationId, status: { not: "ARCHIVED" } },
    });
}

export async function getProjectOwners(organizationId: string) {
    const members = await db.member.findMany({
        where: {
            organizationId,
            user: { ownedProjects: { some: { organizationId } } },
        },
        include: { user: true },
        orderBy: { createdAt: "asc" },
    });
    return members.map((member) => ({
        id: member.user.id,
        name: member.user.name,
    }));
}

export async function getSidebarProjects(organizationId: string) {
    return db.project.findMany({
        where: { organizationId, status: { not: "ARCHIVED" } },
        select: { id: true, name: true, color: true },
        orderBy: { createdAt: "asc" },
    });
}
