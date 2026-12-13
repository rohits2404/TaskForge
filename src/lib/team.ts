import { db } from "./db";

export async function getTeamMembers(organizationId: string) {
    return db.member.findMany({
        where: { organizationId },
        include: {
            user: {
                include: {
                    sessions: { orderBy: { updatedAt: "desc" }, take: 1 },
                },
            },
        },
        orderBy: { createdAt: "asc" },
    });
}

export type TeamMember = Awaited<ReturnType<typeof getTeamMembers>>[number];

export async function getPendingInvitations(organizationId: string) {
    return db.invitation.findMany({
        where: {
            organizationId,
            status: "pending",
            expiresAt: { gt: new Date() },
        },
        include: { user: true },
        orderBy: { createdAt: "desc" },
    });
}

export type PendingInvitation = Awaited<
    ReturnType<typeof getPendingInvitations>
>[number];
