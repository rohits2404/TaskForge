import { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { cookies } from "next/headers";
import { formatTaskKey } from "./status";

export function readCookieName(orgSlug: string) {
    return `notifications-read-${orgSlug}`;
}

export async function getNotifications(
    organization: { id: string; slug: string; taskPrefix: string | null },
    user: { id: string; name: string },
    role: string,
) {
    const userId = user.id;
    const mention = `@${user.name}`;
    const relevant: Prisma.ActivityWhereInput[] = [
        { task: { assigneeId: userId } },
        { type: "COMMENTED", body: { contains: mention } },
    ];
    if (role === "owner" || role === "manager") {
        relevant.push({ type: { in: ["TEAM", "BILLING"] } });
    }

    const activities = await db.activity.findMany({
        where: {
            organizationId: organization.id,
            actorId: { not: userId },
            OR: relevant,
        },
        include: { actor: true, task: true },
        orderBy: { createdAt: "desc" },
        take: 8,
    });

    const cookieStore = await cookies();
    const readAt = cookieStore.get(readCookieName(organization.slug))?.value;
    const lastRead = readAt ? new Date(readAt) : new Date(0);

    return activities.map((activity) => {
        let href = `/${organization.slug}`;
        if (activity.task) {
            const key = formatTaskKey(
                organization.taskPrefix,
                activity.task.number,
            );
            href = `/${organization.slug}/board?project=${activity.task.projectId}&task=${key}`;
        } else if (activity.type === "TEAM") {
            href = `/${organization.slug}/team`;
        } else if (activity.type === "BILLING") {
            href = `/${organization.slug}/billing`;
        }

        return {
            id: activity.id,
            actorName: activity.actor.name,
            actorColor: activity.actor.color,
            actorImage: activity.actor.image,
            text: activity.body.includes(mention)
                ? `Mentioned You On ${activity.target}`
                : `${activity.verb} ${activity.target} ${activity.detail}`.trim(),
            createdAt: activity.createdAt,
            unread: activity.createdAt > lastRead,
            href,
        };
    });
}

export type Notification = Awaited<ReturnType<typeof getNotifications>>[number];
