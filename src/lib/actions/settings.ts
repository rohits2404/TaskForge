"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { audit, type AuditChange } from "@/lib/audit";
import { auth } from "@/lib/auth";
import { getSubscription, isPaid } from "@/lib/billing";
import { db } from "@/lib/db";
import {
    getMembership,
    requirePermission,
    roleLabels,
} from "@/lib/organizations";
import { requireSession } from "@/lib/session";
import { stripe } from "@/lib/stripe";
import {
    organizationSettingsSchema,
    profileSchema,
} from "@/lib/validations/settings";

export type ProfileState = {
    name?: string;
    errors?: { name?: string[]; image?: string[] };
    saved?: boolean;
};

export async function updateProfile(
    _previousState: ProfileState,
    formData: FormData,
): Promise<ProfileState> {
    await requireSession();

    const values = {
        name: String(formData.get("name") ?? ""),
        image: String(formData.get("image") ?? ""),
    };
    const result = profileSchema.safeParse(values);
    if (!result.success) {
        return {
            name: values.name,
            errors: z.flattenError(result.error).fieldErrors,
        };
    }

    await auth.api.updateUser({
        body: { name: result.data.name, image: result.data.image || null },
        headers: await headers(),
    });

    revalidatePath("/", "layout");
    return { name: result.data.name, saved: true };
}

export type OrganizationSettingsState = {
    name?: string;
    errors?: { name?: string[]; logo?: string[] };
    saved?: boolean;
};

function fileNameOf(url: string | null) {
    if (!url) {
        return "—";
    }
    return new URL(url).pathname.split("/").pop() ?? "logo";
}

export async function updateOrganizationSettings(
    orgSlug: string,
    _previousState: OrganizationSettingsState,
    formData: FormData,
): Promise<OrganizationSettingsState> {
    const membership = await requirePermission(orgSlug, {
        organization: ["update"],
    });
    const { organization } = membership;

    const values = {
        name: String(formData.get("name") ?? ""),
        logo: String(formData.get("logo") ?? ""),
    };
    const result = organizationSettingsSchema.safeParse(values);
    if (!result.success) {
        return {
            name: values.name,
            errors: z.flattenError(result.error).fieldErrors,
        };
    }

    const changes: AuditChange[] = [];
    if (result.data.name !== organization.name) {
        changes.push({
            field: "name",
            before: organization.name,
            after: result.data.name,
        });
    }
    if (result.data.logo !== (organization.logo ?? "")) {
        changes.push({
            field: "logo",
            before: fileNameOf(organization.logo),
            after: fileNameOf(result.data.logo),
        });
    }
    if (changes.length === 0) {
        return { name: result.data.name, saved: true };
    }

    await auth.api.updateOrganization({
        body: {
            organizationId: organization.id,
            data: { name: result.data.name, logo: result.data.logo || null },
        },
        headers: await headers(),
    });

    let description = "Updated Organization Name And Logo";
    if (changes.length === 1 && changes[0].field === "name") {
        description = `Renamed The Organization From "${organization.name}" To "${result.data.name}"`;
    } else if (changes.length === 1) {
        description = result.data.logo
            ? "Updated Organization Logo"
            : "Removed Organization Logo";
    }
    await audit(db, membership, {
        category: "SETTINGS",
        action: "org.updated",
        description,
        changes,
    });

    revalidatePath(`/${orgSlug}`, "layout");
    return { name: result.data.name, saved: true };
}

export async function transferOwnership(orgSlug: string, memberId: string) {
    const membership = await requirePermission(orgSlug, {
        member: ["update"],
    });
    const { organization } = membership;
    if (membership.role !== "owner") {
        return { ok: false, message: "Only The Owner Can Transfer Ownership." };
    }

    const target = await db.member.findFirst({
        where: { id: memberId, organizationId: organization.id },
        include: { user: true },
    });
    if (!target || target.userId === membership.userId) {
        return {
            ok: false,
            message: "Pick Another Member Of The Organization.",
        };
    }

    try {
        await auth.api.updateMemberRole({
            body: {
                memberId: target.id,
                role: "owner",
                organizationId: organization.id,
            },
            headers: await headers(),
        });
        await auth.api.updateMemberRole({
            body: {
                memberId: membership.id,
                role: "manager",
                organizationId: organization.id,
            },
            headers: await headers(),
        });
    } catch (error) {
        console.error(error);
        return {
            ok: false,
            message: "Couldn't Transfer Ownership. Try Again.",
        };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: membership.userId,
                type: "TEAM",
                verb: "Made",
                target: target.user.name,
                detail: "The Owner",
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.ownership_transferred",
            description: `Transferred Ownership To ${target.user.name}`,
            changes: [
                {
                    field: "owner",
                    before: membership.user.name,
                    after: target.user.name,
                },
                {
                    field: `${membership.user.name}'s role`,
                    before: "Owner",
                    after: "Manager",
                },
            ],
        });
    });

    revalidatePath(`/${orgSlug}`, "layout");
    return { ok: true, message: "" };
}

export async function leaveOrganization(orgSlug: string) {
    const membership = await getMembership(orgSlug);
    const { organization } = membership;
    if (membership.role === "owner") {
        return { ok: false, message: "Owners Must Transfer Ownership First." };
    }

    await db.$transaction(async (tx) => {
        await tx.activity.create({
            data: {
                organizationId: organization.id,
                actorId: membership.userId,
                type: "TEAM",
                verb: "left",
                target: organization.name,
            },
        });
        await audit(tx, membership, {
            category: "TEAM",
            action: "member.left",
            description: `${membership.user.name} Left The Organization`,
            changes: [
                {
                    field: "role",
                    before: roleLabels[membership.role],
                    after: "—",
                },
                { field: "access", before: "Active", after: "Revoked" },
            ],
        });
    });

    await auth.api.leaveOrganization({
        body: { organizationId: organization.id },
        headers: await headers(),
    });

    redirect("/");
}

export async function deleteOrganization(
    orgSlug: string,
    confirmation: string,
) {
    const { organization } = await requirePermission(orgSlug, {
        organization: ["delete"],
    });
    if (confirmation !== organization.slug) {
        return { ok: false, message: `Type ${organization.slug} to confirm.` };
    }

    const subscription = await getSubscription(organization.id);
    if (subscription?.stripeSubscriptionId && isPaid(subscription)) {
        try {
            await stripe.subscriptions.cancel(
                subscription.stripeSubscriptionId,
            );
        } catch (error) {
            console.error(error);
            return {
                ok: false,
                message: "Stripe Couldn't Cancel The Subscription. Try Again.",
            };
        }
    }

    await auth.api.deleteOrganization({
        body: { organizationId: organization.id },
        headers: await headers(),
    });

    redirect("/");
}
