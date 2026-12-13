import { SeatLimitBanner } from "@/components/billing/seat-limit-banner";
import { SeatUsageBar } from "@/components/billing/seat-usage-bar";
import { RoleBadge } from "@/components/role-badge";
import { InviteDialog, SeatNotice } from "@/components/team/invite-dialog";
import { MembersTable } from "@/components/team/members-table";
import { PendingInvitations } from "@/components/team/pending-invitations";
import { RolePermissions } from "@/components/team/role-permissions";
import { Button } from "@/components/ui/button";
import {
    getSeatUsage,
    getSubscription,
    PRO_SEAT_PRICE,
    SeatUsage,
} from "@/lib/billing";
import { formatUsd, timeAgo } from "@/lib/format";
import {
    getMembership,
    getOrganizationOwner,
    roleLabels,
} from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { previewSeatCharge } from "@/lib/stripe";
import { getPendingInvitations, getTeamMembers } from "@/lib/team";
import { LockIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

async function inviteSeatNotice(
    organizationId: string,
    seats: SeatUsage,
    role: string,
    ownerName: string,
): Promise<SeatNotice | null> {
    if (!seats.full) {
        return null;
    }
    if (!seats.paid) {
        return {
            tone: "warning",
            title: "No Free Seats.",
            text: "The Free Plan Includes 3 Seats, So This Invite Waits Until The Organization Upgrades To Pro.",
            button: "Send Invite",
        };
    }
    if (role !== "owner") {
        return {
            tone: "warning",
            title: "No Free Seats.",
            text: `We'll Send The Invite And Ask ${ownerName} (Owner) To Approve 1 Extra Seat At $${PRO_SEAT_PRICE}/Mo.`,
            button: "Send & Request A Seat",
        };
    }

    const subscription = await getSubscription(organizationId);
    let charge = 0;
    if (subscription?.stripeSubscriptionId) {
        charge = await previewSeatCharge(
            subscription.stripeCustomerId,
            subscription.stripeSubscriptionId,
            seats.limit + 1,
        );
    }
    return {
        tone: "info",
        title: `All ${seats.limit} Seats Are In Use.`,
        text: `Sending Adds 1 Seat: ${formatUsd(charge)} Today (Prorated), Then $${(seats.limit + 1) * PRO_SEAT_PRICE}/Mo.`,
        button: "Add Seat & Send Invite",
    };
}

const TeamPage = async ({ params }: PageProps<"/[orgSlug]/team">) => {
    const { orgSlug } = await params;
    const session = await requireSession();
    const { organization, role } = await getMembership(orgSlug);
    const members = await getTeamMembers(organization.id);
    const organizationOwner = await getOrganizationOwner(organization.id);
    const invitations = await getPendingInvitations(organization.id);
    const seats = await getSeatUsage(organization.id);
    const canManageBilling = can(role, { billing: ["manage"] });
    const seatNotice = can(role, { invitation: ["create"] })
        ? await inviteSeatNotice(
              organization.id,
              seats,
              role,
              organizationOwner?.name ?? "An Owner",
          )
        : null;

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                        Team &amp; Roles
                    </h1>
                    <p className="mt-0.5 text-muted-foreground">
                        {seats.used} Of {seats.limit} Seats Used · Roles Control
                        What Each Person Can Do
                    </p>
                </div>
                <InviteDialog
                    orgSlug={orgSlug}
                    allowed={can(role, { invitation: ["create"] })}
                    canInviteManagers={role === "owner"}
                    organizationName={organization.name}
                    roleLabel={roleLabels[role]}
                    owner={organizationOwner}
                    seatNotice={seatNotice}
                />
            </div>
            {role === "member" && (
                <div className="flex items-center gap-2.5 rounded-lg bg-primary-soft py-2.5 pr-3 pl-3.5 leading-normal text-primary-text">
                    <LockIcon className="size-4 shrink-0" />
                    <div>
                        You&apos;re A <RoleBadge role="member" /> In{" "}
                        {organization.name}. Inviting And Removing People
                        Requires <RoleBadge role="manager" />; Changing Roles
                        Requires <RoleBadge role="owner" />. Click A Locked
                        Button To Request Access.
                    </div>
                </div>
            )}
            {seats.full && (
                <SeatLimitBanner
                    action={
                        canManageBilling && (
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="h-7.5 text-xs"
                            >
                                <Link
                                    href={
                                        seats.paid
                                            ? `/${orgSlug}/billing?seats=${seats.limit + 1}`
                                            : `/${orgSlug}/billing`
                                    }
                                >
                                    {seats.paid
                                        ? `Add Seat · $${PRO_SEAT_PRICE}/mo`
                                        : "Upgrade To Pro"}
                                </Link>
                            </Button>
                        )
                    }
                >
                    <b>All {seats.limit} Seats Are In Use.</b>{" "}
                    {canManageBilling
                        ? "Pending Invites Can't Join Until You Add A Seat."
                        : "Pending Invites Can't Join Until An Owner Adds A Seat."}
                </SeatLimitBanner>
            )}
            <section className="rounded-lg border border-border bg-card shadow-xs">
                <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                    <span className="font-semibold">
                        Members{" "}
                        <span className="font-medium text-muted-foreground">
                            {members.length}
                        </span>
                    </span>
                    <div className="flex w-50 items-center gap-2">
                        <SeatUsageBar percent={seats.percent} />
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {seats.used}/{seats.limit}
                        </span>
                    </div>
                </div>
                <MembersTable
                    orgSlug={orgSlug}
                    members={members}
                    currentUserId={session.user.id}
                    canChangeRoles={can(role, { member: ["update"] })}
                    canRemove={can(role, { member: ["delete"] })}
                    viewerRole={role}
                    organizationName={organization.name}
                    roleLabel={roleLabels[role]}
                    owner={organizationOwner}
                />
            </section>
            <PendingInvitations
                orgSlug={orgSlug}
                canManage={can(role, { invitation: ["create", "cancel"] })}
                waitingForSeat={seats.full}
                invitations={invitations.map((invitation) => ({
                    id: invitation.id,
                    email: invitation.email,
                    role: invitation.role ?? "member",
                    invitedBy: invitation.user.name,
                    sent: timeAgo(invitation.createdAt),
                }))}
            />
            <RolePermissions currentRole={role} />
        </div>
    );
};

export default TeamPage;
