import { AuthCard } from "@/components/auth/auth-card";
import { AcceptInviteForm } from "@/components/invite/accept-invite-form";
import { OrgLogo } from "@/components/org-logo";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { getOpenInvitation, invitedRole } from "@/lib/invitations";
import { getSession } from "@/lib/session";
import { CheckIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const roleAccess = {
    member: {
        allowed: [
            "Work On Tasks Assigned To You",
            "Comment And Move Tasks Across The Board",
        ],
        locked: "Creating Projects Requires Manager",
    },
    manager: {
        allowed: [
            "Create Projects And Tasks For The Team",
            "Invite And Remove Members",
        ],
        locked: "Changing Roles Requires Owner",
    },
};

const InvitePage = async ({ params }: PageProps<"/invite/[id]">) => {
    const { id } = await params;
    const invitation = await getOpenInvitation(id);
    const session = await getSession();

    if (!invitation) {
        return (
            <AuthCard
                title="This Invite Is No Longer Valid"
                description="It Was Revoked, Already Used Or Has Expired. Ask The Person Who Invited You To Send A New One."
            >
                <Button asChild className="h-11 rounded-lg text-sm">
                    <Link href="/">Go To TaskForge</Link>
                </Button>
            </AuthCard>
        );
    }

    if (session && session.user.email !== invitation.email) {
        return (
            <AuthCard
                title={`This Invite Is For ${invitation.email}`}
                description={`You're Logged In As ${session.user.email}. Log Out From The User Menu, Then Open The Invite Link Again.`}
            >
                <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-lg text-sm"
                >
                    <Link href="/">Back To TaskForge</Link>
                </Button>
            </AuthCard>
        );
    }

    const existingUser = await db.user.findUnique({
        where: { email: invitation.email },
    });
    const role = invitedRole(invitation.role);
    const { organization, user: inviter } = invitation;

    return (
        <Card className="w-full max-w-105 gap-4 rounded-lg border border-border p-8 text-[13px] ring-0">
            <div className="flex items-center gap-3">
                <OrgLogo
                    name={organization.name}
                    logo={organization.logo}
                    color={organization.color}
                />
                <UserAvatar
                    name={inviter.name}
                    image={inviter.image}
                    color={inviter.color}
                    size="lg"
                />
            </div>
            <div>
                <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                    Join {organization.name}
                </h1>
                <p className="mt-0.5 text-muted-foreground">
                    <b className="text-foreground">{inviter.name}</b> Invited
                    You To Collaborate On {organization.name} As
                </p>
                <div className="mt-2">
                    <RoleBadge role={role} />
                </div>
            </div>
            <ul className="flex flex-col gap-1.5">
                {roleAccess[role].allowed.map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                        <CheckIcon className="size-4 text-success-text" />
                        {item}
                    </li>
                ))}
                <li className="flex items-center gap-1.5 text-muted-foreground">
                    <LockIcon className="size-4" />
                    {roleAccess[role].locked}
                </li>
            </ul>
            <AcceptInviteForm
                invitationId={invitation.id}
                email={invitation.email}
                signedIn={session !== null}
                hasAccount={existingUser !== null}
            />
            <p className="text-center text-xs text-muted-foreground">
                Invite Expires {formatDate(invitation.expiresAt)}
            </p>
        </Card>
    );
};

export default InvitePage;
