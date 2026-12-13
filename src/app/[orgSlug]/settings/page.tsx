import { GatedButton } from "@/components/gated-button";
import { RoleBadge } from "@/components/role-badge";
import { DangerRow, DangerZone } from "@/components/settings/danger-zone";
import { DeleteOrganizationDialog } from "@/components/settings/delete-organization-dialog";
import { OrganizationForm } from "@/components/settings/organization-form";
import { ProfileForm } from "@/components/settings/profile-form";
import { AppearanceCard } from "@/components/theme-switch";
import { initialsOf } from "@/components/user-avatar";
import { getSubscription, isPaid } from "@/lib/billing";
import { db } from "@/lib/db";
import {
    getMembership,
    getOrganizationOwner,
    roleLabels,
} from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { getTeamMembers } from "@/lib/team";
import { LockIcon, Trash2Icon } from "lucide-react";
import React from "react";

async function deleteSummary(organizationId: string, memberCount: number) {
    const projects = await db.project.count({ where: { organizationId } });
    const tasks = await db.task.count({ where: { organizationId } });
    const subscription = await getSubscription(organizationId);
    const billing = isPaid(subscription)
        ? "The Stripe Subscription Is Cancelled Immediately."
        : "";
    return `${projects} Projects, ${tasks} Tasks, ${memberCount} Memberships And The Full Audit History Will Be Permanently Deleted.${billing}`;
}

const SettingsPage = async ({ params }: PageProps<"/[orgSlug]/settings">) => {
    const { orgSlug } = await params;
    const { user, organization, role } = await getMembership(orgSlug);
    const owner = await getOrganizationOwner(organization.id);
    const canEdit = can(role, { organization: ["update"] });
    const canDelete = can(role, { organization: ["delete"] });
    const members = await getTeamMembers(organization.id);

    return (
        <div className="mx-auto flex max-w-205 flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
            <div>
                <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                    Settings
                </h1>
                <p className="mt-0.5 text-muted-foreground">
                    Your Profile, The Organization Profile, And Dangerous
                    Actions.
                </p>
            </div>
            <ProfileForm
                user={{
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    color: user.color,
                }}
                initials={initialsOf(user.name)}
            />
            {!canEdit && (
                <div className="flex items-center gap-2.5 rounded-lg bg-primary-soft py-2.5 pr-3 pl-3.5 leading-normal text-primary-text">
                    <LockIcon className="size-4 shrink-0" />
                    <div>
                        {organization.name}&apos;s Settings Are Read-Only For
                        Your Role. Editing Requires <RoleBadge role="owner" />.
                    </div>
                </div>
            )}
            <OrganizationForm
                organization={{
                    name: organization.name,
                    slug: organization.slug,
                    logo: organization.logo,
                    color: organization.color,
                }}
                canEdit={canEdit}
                roleLabel={roleLabels[role]}
                owner={owner}
            />
            <AppearanceCard />
            <DangerZone
                orgSlug={orgSlug}
                organizationName={organization.name}
                isOwner={role === "owner"}
                members={members
                    .filter((member) => member.userId !== user.id)
                    .map((member) => ({
                        id: member.id,
                        name: member.user.name,
                    }))}
                roleLabel={roleLabels[role]}
                owner={owner}
            >
                <DangerRow
                    title="Delete Organization"
                    description="Deletes All Projects, Tasks And Audit History And Cancels The Stripe Subscription. This Can't Be Undone."
                >
                    {canDelete ? (
                        <DeleteOrganizationDialog
                            orgSlug={orgSlug}
                            organizationName={organization.name}
                            summary={await deleteSummary(
                                organization.id,
                                members.length,
                            )}
                        />
                    ) : (
                        <GatedButton
                            allowed={false}
                            requires="owner"
                            icon={<Trash2Icon />}
                            organizationName={organization.name}
                            roleLabel={roleLabels[role]}
                            owner={owner}
                            className="min-w-39 bg-destructive text-white"
                        >
                            Delete Organization
                        </GatedButton>
                    )}
                </DangerRow>
            </DangerZone>
        </div>
    );
};

export default SettingsPage;
