import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

function startOfToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

function addDays(date: Date, days: number) {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export async function getDashboardStats(organizationId: string) {
    const today = startOfToday();
    const openTask: Prisma.TaskWhereInput = {
        organizationId,
        completedAt: null,
        project: { status: { not: "ARCHIVED" } },
    };

    const projects = await db.project.findMany({
        where: { organizationId, status: { not: "ARCHIVED" } },
        select: { status: true },
    });
    const activeProjects = projects.filter(
        (project) =>
            project.status === "ACTIVE" || project.status === "AT_RISK",
    ).length;
    const atRiskProjects = projects.filter(
        (project) => project.status === "AT_RISK",
    ).length;

    const openTasks = await db.task.count({ where: openTask });
    const dueThisWeek = await db.task.count({
        where: { ...openTask, dueDate: { gte: today, lt: addDays(today, 8) } },
    });
    const overdue = await db.task.count({
        where: { ...openTask, dueDate: { lt: today } },
    });

    return {
        totalProjects: projects.length,
        activeProjects,
        atRiskProjects,
        openTasks,
        dueThisWeek,
        overdue,
    };
}

export async function getActiveProjects(organizationId: string) {
    const projects = await db.project.findMany({
        where: { organizationId, status: { in: ["ACTIVE", "AT_RISK"] } },
        include: {
            owner: true,
            tasks: { select: { completedAt: true } },
        },
        orderBy: { createdAt: "asc" },
    });

    return projects.map((project) => {
        const done = project.tasks.filter((task) => task.completedAt).length;
        const total = project.tasks.length;
        return {
            ...project,
            progress: total === 0 ? 0 : Math.round((done / total) * 100),
        };
    });
}

export async function getMyTasks(organizationId: string, userId: string) {
    return db.task.findMany({
        where: {
            organizationId,
            assigneeId: userId,
            completedAt: null,
            project: { status: { not: "ARCHIVED" } },
        },
        orderBy: { dueDate: "asc" },
    });
}

export async function getRecentActivity(organizationId: string) {
    return db.activity.findMany({
        where: { organizationId },
        include: { actor: true },
        orderBy: { createdAt: "desc" },
        take: 7,
    });
}

export async function getCompletedThisWeek(organizationId: string) {
    const today = startOfToday();
    const firstDay = addDays(today, -6);

    const tasks = await db.task.findMany({
        where: { organizationId, completedAt: { gte: firstDay } },
        select: { completedAt: true },
    });

    const days = [];
    for (let offset = 0; offset < 7; offset++) {
        const start = addDays(firstDay, offset);
        const end = addDays(start, 1);
        const count = tasks.filter(
            (task) =>
                task.completedAt &&
                task.completedAt >= start &&
                task.completedAt < end,
        ).length;
        days.push({
            label: new Intl.DateTimeFormat("en-US", {
                weekday: "short",
            }).format(start),
            count,
            isToday: offset === 6,
        });
    }
    return days;
}
