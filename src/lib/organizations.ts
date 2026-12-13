import { cache } from "react";
import { requireSession } from "./session";
import { db } from "./db";
import { notFound } from "next/navigation";
import { can, PermissionRequest } from "./permissions";

export const roleLabels: Record<string, string> = {
    owner: "Owner",
    manager: "Manager",
    member: "Member",
};

export const getMembership = cache(async (orgSlug: string) => {
    const session = await requireSession();

    const membership = await db.member.findFirst({
        where: { userId: session.user.id, organization: { slug: orgSlug } },
        include: { organization: true, user: true },
    });
    if (!membership) {
        notFound();
    }

    return membership;
});

export async function getMemberships(userId: string) {
    return db.member.findMany({
        where: { userId },
        include: {
            organization: {
                include: {
                    subscription: true,
                    _count: { select: { members: true } },
                },
            },
        },
        orderBy: { createdAt: "asc" },
    });
}

export async function requirePermission(
    orgSlug: string,
    request: PermissionRequest,
) {
    const membership = await getMembership(orgSlug);
    if (!can(membership.role, request)) {
        throw new Error(
            "Your Role Doesn't Allow This. Ask An Owner For Access.",
        );
    }
    return membership;
}

export async function getOrganizationOwner(organizationId: string) {
    const owner = await db.member.findFirst({
        where: { organizationId, role: "owner" },
        include: { user: true },
        orderBy: { createdAt: "asc" },
    });
    return owner?.user ?? null;
}

export async function getOrganizationMembers(organizationId: string) {
    const members = await db.member.findMany({
        where: { organizationId },
        include: { user: true },
        orderBy: { createdAt: "asc" },
    });
    return members.map((member) => ({
        id: member.user.id,
        name: member.user.name,
        color: member.user.color,
    }));
}
