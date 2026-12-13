"use client";

import { MailIcon } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resendInvitation, revokeInvitation } from "@/lib/actions/team";

type Invitation = {
    id: string;
    email: string;
    role: string;
    invitedBy: string;
    sent: string;
};

type PendingInvitationsProps = {
    orgSlug: string;
    invitations: Invitation[];
    canManage: boolean;
    waitingForSeat: boolean;
};

export function PendingInvitations({
    orgSlug,
    invitations,
    canManage,
    waitingForSeat,
}: PendingInvitationsProps) {
    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center border-b border-border px-4 py-2.5">
                <span className="font-semibold">
                    Pending Invitations{" "}
                    <span className="font-medium text-muted-foreground">
                        {invitations.length}
                    </span>
                </span>
            </div>
            {invitations.map((invitation) => (
                <InvitationRow
                    key={invitation.id}
                    orgSlug={orgSlug}
                    invitation={invitation}
                    canManage={canManage}
                    waitingForSeat={waitingForSeat}
                />
            ))}
            {invitations.length === 0 && (
                <p className="p-7 text-center text-muted-foreground">
                    No Pending Invitations.
                </p>
            )}
        </section>
    );
}

type InvitationRowProps = {
    orgSlug: string;
    invitation: Invitation;
    canManage: boolean;
    waitingForSeat: boolean;
};

function InvitationRow({
    orgSlug,
    invitation,
    canManage,
    waitingForSeat,
}: InvitationRowProps) {
    const [pending, startTransition] = useTransition();

    function resend() {
        startTransition(async () => {
            const result = await resendInvitation(orgSlug, invitation.id);
            if (!result.ok) {
                toast.error("Couldn't Resend The Invite. Try Again.");
                return;
            }
            toast(`Invite Re-Sent To ${invitation.email}`);
        });
    }

    function revoke() {
        startTransition(async () => {
            const result = await revokeInvitation(orgSlug, invitation.id);
            if (!result.ok) {
                toast.error("Couldn't Revoke The Invite. Try Again.");
                return;
            }
            toast(`Revoked Invite For ${invitation.email}`);
        });
    }

    return (
        <div className="flex min-h-13 items-center gap-2.5 border-b border-border px-4 py-2.5 last:border-b-0">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground-secondary">
                <MailIcon className="size-4" />
            </span>
            <div className="min-w-0 grow">
                <div className="truncate font-semibold">{invitation.email}</div>
                <div className="text-xs text-muted-foreground">
                    Invited By {invitation.invitedBy} · {invitation.sent}
                </div>
            </div>
            <RoleBadge role={invitation.role} />
            <span
                className={cn(
                    "hidden h-5 items-center rounded-full border px-1.75 text-[11px] font-medium sm:inline-flex",
                    waitingForSeat
                        ? "border-warning-border bg-warning-soft text-warning-text"
                        : "border-border bg-muted text-foreground-secondary",
                )}
            >
                {waitingForSeat ? "Waiting For Seat" : "Pending"}
            </span>
            {canManage && (
                <>
                    <Button
                        variant="outline"
                        disabled={pending}
                        onClick={resend}
                        className="h-7.5 px-2.75 text-xs"
                    >
                        Resend
                    </Button>
                    <Button
                        variant="ghost"
                        disabled={pending}
                        onClick={revoke}
                        className="h-7.5 px-2.75 text-xs"
                    >
                        Revoke
                    </Button>
                </>
            )}
        </div>
    );
}
