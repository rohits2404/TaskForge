"use server";

import { APIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { audit } from "../audit";
import { auth } from "../auth";
import { getSeatUsage, PRO_SEAT_PRICE } from "../billing";
import { db } from "../db";
import { sendEmail } from "../email";
import {
    getOrganizationOwner,
    requirePermission,
    roleLabels,
} from "../organizations";
import { inviteSchema, roleSchema } from "../validations/team";
import { updateSeats } from "./billing";

export async function changeMemberRole(
    orgSlug: string,
    memberId: string,
    role: string,
) {
    const membership = await requirePermission(orgSlug, {
        member: ["update"],
    });
    const { organization, userId } = membership;

    const result = roleSchema.safeParse(role);
    if (!result.success) {
        return { ok: false };
    }

    const member = await db.member.findFirst({
        where: { id: memberId, organizationId: organization.id },
        include: { user: true },
    });
    if (!member || member.userId === userId) {
        return { ok: false };
    }

    try {
        await auth.api.updateMemberRole({
            body: {
                memberId,
                role: result.data,
                organizationId: organization.id,
            },
            headers: await headers(),
        });
    } catch {
        return { ok: false };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: userId,
                type: "TEAM",
                verb: "Changed The Role Of",
                target: member.user.name,
                detail: `To ${roleLabels[result.data]}`,
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.role_changed",
            description: `Changed ${member.user.name} From ${roleLabels[member.role]} To ${roleLabels[result.data]}`,
            changes: [
                {
                    field: "role",
                    before: roleLabels[member.role],
                    after: roleLabels[result.data],
                },
            ],
        });
    });

    revalidatePath(`/${orgSlug}`, "layout");
    return { ok: true };
}

export async function removeMember(orgSlug: string, memberId: string) {
    const membership = await requirePermission(orgSlug, {
        member: ["delete"],
    });
    const { organization, userId, role } = membership;

    const member = await db.member.findFirst({
        where: { id: memberId, organizationId: organization.id },
        include: { user: true },
    });
    if (!member || member.userId === userId || member.role === "owner") {
        return { ok: false };
    }
    if (role === "manager" && member.role === "manager") {
        return { ok: false };
    }

    try {
        await auth.api.removeMember({
            body: {
                memberIdOrEmail: memberId,
                organizationId: organization.id,
            },
            headers: await headers(),
        });
    } catch {
        return { ok: false };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: userId,
                type: "TEAM",
                verb: "removed",
                target: member.user.name,
                detail: `From ${organization.name}`,
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.removed",
            description: `Removed ${member.user.email} From The Organization`,
            changes: [
                { field: "role", before: roleLabels[member.role], after: "—" },
                { field: "access", before: "Active", after: "Revoked" },
            ],
        });
    });

    revalidatePath(`/${orgSlug}`, "layout");
    return { ok: true };
}

export type InviteState = {
    values?: { email: string; role: string };
    errors?: { email?: string[]; role?: string[] };
    message?: string;
    sentTo?: string;
};

export async function inviteMember(
    orgSlug: string,
    _previousState: InviteState,
    formData: FormData,
): Promise<InviteState> {
    const membership = await requirePermission(orgSlug, {
        invitation: ["create"],
    });
    const { organization, userId, role } = membership;

    const values = {
        email: String(formData.get("email") ?? "")
            .trim()
            .toLowerCase(),
        role: String(formData.get("role") ?? "member"),
    };

    const result = inviteSchema.safeParse(values);
    if (!result.success) {
        return { values, errors: z.flattenError(result.error).fieldErrors };
    }
    if (result.data.role === "manager" && role !== "owner") {
        return {
            values,
            errors: { role: ["Only Owners Can Invite Managers"] },
        };
    }

    const seats = await getSeatUsage(organization.id);
    const addSeat = seats.full && seats.paid && role === "owner";
    if (addSeat) {
        const seatResult = await updateSeats(orgSlug, seats.limit + 1);
        if (!seatResult.ok) {
            return { values, message: seatResult.message };
        }
    }

    try {
        await auth.api.createInvitation({
            body: {
                email: result.data.email,
                role: result.data.role,
                organizationId: organization.id,
            },
            headers: await headers(),
        });
    } catch (error) {
        if (error instanceof APIError) {
            return { values, errors: { email: [error.message] } };
        }
        console.error(error);
        return { values, message: "We Couldn't Send The Invite. Try Again." };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: userId,
                type: "TEAM",
                verb: "invited",
                target: result.data.email,
                detail: `As ${roleLabels[result.data.role]}`,
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.invited",
            description: `Invited ${result.data.email} As ${roleLabels[result.data.role]}`,
            changes: [
                { field: "email", before: "—", after: result.data.email },
                {
                    field: "role",
                    before: "—",
                    after: roleLabels[result.data.role],
                },
            ],
        });
    });

    let note = "";
    if (addSeat) {
        note = " · Seat Added";
    } else if (seats.full && seats.paid) {
        await requestSeat(membership, seats.limit, result.data.email);
        note = " · Seat Request Sent To The Owner";
    }

    revalidatePath(`/${orgSlug}`, "layout");
    return { sentTo: `${result.data.email}${note}` };
}

async function requestSeat(
    membership: Awaited<ReturnType<typeof requirePermission>>,
    seatLimit: number,
    email: string,
) {
    const { organization, user } = membership;
    const owner = await getOrganizationOwner(organization.id);
    if (owner) {
        const url = `${process.env.BETTER_AUTH_URL}/${organization.slug}/billing?seats=${seatLimit + 1}`;
        try {
            await sendEmail({
                to: owner.email,
                subject: `${user.name} Asked For A Seat In ${organization.name}`,
                heading: "A Seat Was Requested",
                text: `Hi ${owner.name},\n\n${user.name} Invited ${email} To ${organization.name}, But All ${seatLimit} Seats Are In Use. Add a Seat ($${PRO_SEAT_PRICE}/mo) So They Can Join.\n\n${url}`,
                action: { label: "Review Seats", url },
            });
        } catch (error) {
            console.error(error);
        }
    }
    await audit(db, membership, {
        category: "BILLING",
        action: "seat.requested",
        description: `Requested 1 Extra Seat For ${email}`,
        changes: [
            {
                field: "seats",
                before: String(seatLimit),
                after: `${seatLimit + 1} (Pending Approval)`,
            },
        ],
    });
}

async function findPendingInvitation(organizationId: string, id: string) {
    return db.invitation.findFirst({
        where: { id, organizationId, status: "pending" },
    });
}

export async function resendInvitation(orgSlug: string, invitationId: string) {
    const { organization } = await requirePermission(orgSlug, {
        invitation: ["create"],
    });

    const invitation = await findPendingInvitation(
        organization.id,
        invitationId,
    );
    if (!invitation) {
        return { ok: false };
    }

    try {
        await auth.api.createInvitation({
            body: {
                email: invitation.email,
                role: invitation.role === "manager" ? "manager" : "member",
                organizationId: organization.id,
                resend: true,
            },
            headers: await headers(),
        });
    } catch (error) {
        console.error(error);
        return { ok: false };
    }

    revalidatePath(`/${orgSlug}/team`);
    return { ok: true };
}

export async function revokeInvitation(orgSlug: string, invitationId: string) {
    const membership = await requirePermission(orgSlug, {
        invitation: ["cancel"],
    });
    const { organization, userId } = membership;

    const invitation = await findPendingInvitation(
        organization.id,
        invitationId,
    );
    if (!invitation) {
        return { ok: false };
    }

    try {
        await auth.api.cancelInvitation({
            body: { invitationId },
            headers: await headers(),
        });
    } catch (error) {
        console.error(error);
        return { ok: false };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: userId,
                type: "TEAM",
                verb: "Revoked The Invite For",
                target: invitation.email,
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.invite_revoked",
            description: `Revoked Invite For ${invitation.email}`,
            changes: [{ field: "invite", before: "Pending", after: "Revoked" }],
        });
    });

    revalidatePath(`/${orgSlug}`, "layout");
    return { ok: true };
}
