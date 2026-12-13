import { RoleBadge } from "../role-badge";
import {
    RemoveMemberButton,
    type RemoveLock,
} from "../team/remove-member-button";
import { RoleSelect } from "../team/role-select";
import { UserAvatar } from "../user-avatar";
import { formatDate, timeAgo } from "@/lib/format";
import type { TeamMember } from "@/lib/team";

const columns =
    "grid grid-cols-[minmax(240px,2fr)_170px_110px_110px_116px] items-center gap-3 px-4";

function lastActive(member: TeamMember) {
    const session = member.user.sessions[0];
    if (!session) {
        return "—";
    }
    const minutes = (Date.now() - session.updatedAt.getTime()) / 60000;
    if (minutes < 5) {
        return "Online Now";
    }
    return timeAgo(session.updatedAt);
}

function roleLockedReason(
    member: TeamMember,
    currentUserId: string,
    canChangeRoles: boolean,
) {
    if (!canChangeRoles) {
        return "Requires Owner";
    }
    if (member.userId === currentUserId) {
        return "Transfer Ownership In Settings";
    }
    return "";
}

function removeLock(
    member: TeamMember,
    viewerRole: string,
    canRemove: boolean,
): RemoveLock {
    if (!canRemove) {
        return "manager";
    }
    if (member.role === "owner") {
        return "protected";
    }
    if (viewerRole === "manager" && member.role === "manager") {
        return "owner";
    }
    return "none";
}

type MembersTableProps = {
    orgSlug: string;
    members: TeamMember[];
    currentUserId: string;
    canChangeRoles: boolean;
    canRemove: boolean;
    viewerRole: string;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
};

export function MembersTable({
    orgSlug,
    members,
    currentUserId,
    canChangeRoles,
    canRemove,
    viewerRole,
    organizationName,
    roleLabel,
    owner,
}: MembersTableProps) {
    return (
        <div className="overflow-x-auto">
            <div role="table" aria-label="Members" className="min-w-205">
                <div
                    role="row"
                    className={`${columns} min-h-9 border-b border-border bg-subtle text-xs font-medium text-muted-foreground`}
                >
                    <span role="columnheader">Member</span>
                    <span role="columnheader">Role</span>
                    <span role="columnheader">Joined</span>
                    <span role="columnheader">Last Active</span>
                    <span role="columnheader" />
                </div>
                {members.map((member) => (
                    <div
                        key={member.id}
                        role="row"
                        className={`${columns} min-h-13 border-b border-border last:border-b-0 hover:bg-subtle`}
                    >
                        <div
                            role="cell"
                            className="flex min-w-0 items-center gap-3"
                        >
                            <UserAvatar
                                name={member.user.name}
                                image={member.user.image}
                                color={member.user.color}
                                size="lg"
                            />
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="truncate font-semibold">
                                        {member.user.name}
                                    </span>
                                    {member.userId === currentUserId && (
                                        <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted px-1.75 text-[11px] font-medium text-foreground-secondary">
                                            You
                                        </span>
                                    )}
                                </div>
                                <div className="truncate text-xs text-muted-foreground">
                                    {member.user.email}
                                </div>
                            </div>
                        </div>
                        <div role="cell" className="flex items-center gap-2">
                            <RoleBadge role={member.role} />
                            <RoleSelect
                                key={member.role}
                                orgSlug={orgSlug}
                                memberId={member.id}
                                memberName={member.user.name}
                                role={member.role}
                                lockedReason={roleLockedReason(
                                    member,
                                    currentUserId,
                                    canChangeRoles,
                                )}
                            />
                        </div>
                        <span
                            role="cell"
                            className="text-[12.5px] text-muted-foreground"
                        >
                            {formatDate(member.createdAt)}
                        </span>
                        <span
                            role="cell"
                            className="text-[12.5px] text-muted-foreground"
                        >
                            {lastActive(member)}
                        </span>
                        <span role="cell" className="justify-self-end">
                            {member.userId !== currentUserId && (
                                <RemoveMemberButton
                                    orgSlug={orgSlug}
                                    memberId={member.id}
                                    memberName={member.user.name}
                                    lock={removeLock(
                                        member,
                                        viewerRole,
                                        canRemove,
                                    )}
                                    organizationName={organizationName}
                                    roleLabel={roleLabel}
                                    owner={owner}
                                />
                            )}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
