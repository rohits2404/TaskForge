import { db } from "@/lib/db";

export async function getOpenInvitation(id: string) {
    return db.invitation.findFirst({
        where: { id, status: "pending", expiresAt: { gt: new Date() } },
        include: { organization: true, user: true },
    });
}

export function invitedRole(role: string | null) {
    return role === "manager" ? "manager" : "member";
}
