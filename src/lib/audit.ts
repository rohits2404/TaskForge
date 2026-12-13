import { AuditCategory, Prisma } from "@/generated/prisma/client";
import { headers } from "next/headers";
import { roleLabels } from "./organizations";
import { db } from "./db";
import { z } from "zod";

export type AuditChange = {
    field: string;
    before: string;
    after: string;
};

type AuditActor = {
    organizationId: string;
    userId: string;
    role: string;
    user: { name: string };
};

type AuditEvent = {
    category: AuditCategory;
    action: string;
    description: string;
    changes?: AuditChange[];
};

export async function audit(
    tx: Prisma.TransactionClient,
    actor: AuditActor,
    event: AuditEvent,
) {
    const requestHeaders = await headers();
    const forwardedFor = requestHeaders.get("x-forwarded-for");

    await tx.auditLog.create({
        data: {
            organizationId: actor.organizationId,
            actorId: actor.userId,
            actorName: actor.user.name,
            actorRole: roleLabels[actor.role] ?? actor.role,
            category: event.category,
            action: event.action,
            description: event.description,
            changes: event.changes ?? [],
            ipAddress: forwardedFor ? forwardedFor.split(",")[0].trim() : null,
            userAgent: requestHeaders.get("user-agent"),
            requestId: `req_${crypto.randomUUID().slice(0, 13).replace("-", "")}`,
        },
    });
}

export async function auditFromStripe(
    organizationId: string,
    stripeEventId: string,
    event: AuditEvent,
) {
    const existing = await db.auditLog.findFirst({
        where: { requestId: stripeEventId },
    });
    if (existing) {
        return;
    }

    const requestHeaders = await headers();
    await db.auditLog.create({
        data: {
            organizationId,
            actorName: "Stripe webhook",
            actorRole: "System",
            category: event.category,
            action: event.action,
            description: event.description,
            changes: event.changes ?? [],
            userAgent: requestHeaders.get("user-agent"),
            requestId: stripeEventId,
        },
    });
}

export const auditCategoryLabels: Record<AuditCategory, string> = {
    TEAM: "Team",
    PROJECTS: "Projects",
    TASKS: "Tasks",
    BILLING: "Billing",
    SETTINGS: "Settings",
};

export const auditCategories: Record<string, AuditCategory> = {
    team: "TEAM",
    projects: "PROJECTS",
    tasks: "TASKS",
    billing: "BILLING",
    settings: "SETTINGS",
};

export type AuditFilters = {
    query?: string;
    actor?: string;
    days?: number;
    category?: string;
};

function auditWhere(organizationId: string, filters: AuditFilters) {
    const where: Prisma.AuditLogWhereInput = { organizationId };
    if (filters.days) {
        where.createdAt = {
            gte: new Date(Date.now() - filters.days * 86400000),
        };
    }
    if (filters.actor === "system") {
        where.actorId = null;
    } else if (filters.actor) {
        where.actorId = filters.actor;
    }
    if (filters.query) {
        where.OR = [
            { action: { contains: filters.query, mode: "insensitive" } },
            { description: { contains: filters.query, mode: "insensitive" } },
        ];
    }
    return where;
}

export async function getAuditEvents(
    organizationId: string,
    filters: AuditFilters = {},
) {
    const where = auditWhere(organizationId, filters);
    if (filters.category && auditCategories[filters.category]) {
        where.category = auditCategories[filters.category];
    }

    return db.auditLog.findMany({
        where,
        include: { actor: true },
        orderBy: { createdAt: "desc" },
        take: 200,
    });
}

export async function countAuditEvents(
    organizationId: string,
    filters: AuditFilters,
) {
    const groups = await db.auditLog.groupBy({
        by: ["category"],
        where: auditWhere(organizationId, filters),
        _count: true,
    });

    const counts: Record<string, number> = { all: 0 };
    for (const [key, category] of Object.entries(auditCategories)) {
        const group = groups.find((item) => item.category === category);
        counts[key] = group ? group._count : 0;
        counts.all += counts[key];
    }
    return counts;
}

export async function getAuditActors(organizationId: string) {
    const members = await db.member.findMany({
        where: {
            organizationId,
            user: { auditLogs: { some: { organizationId } } },
        },
        include: { user: true },
        orderBy: { createdAt: "asc" },
    });
    const actors = members.map((member) => ({
        id: member.userId,
        name: member.user.name,
    }));

    const system = await db.auditLog.findFirst({
        where: { organizationId, actorId: null },
    });
    if (system) {
        actors.push({ id: "system", name: system.actorName });
    }
    return actors;
}

export type AuditRow = Awaited<ReturnType<typeof getAuditEvents>>[number];

const auditChangesSchema = z.array(
    z.object({ field: z.string(), before: z.string(), after: z.string() }),
);

export function parseChanges(event: AuditRow): AuditChange[] {
    const result = auditChangesSchema.safeParse(event.changes);
    if (!result.success || result.data.length === 0) {
        return [{ field: "detail", before: "—", after: event.description }];
    }
    return result.data;
}
