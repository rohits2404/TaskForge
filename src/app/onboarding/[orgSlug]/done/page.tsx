import { OnboardingSteps } from "@/components/onboarding/onboarding-steps";
import { OrgLogo } from "@/components/org-logo";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { db } from "@/lib/db";
import { getMembership } from "@/lib/organizations";
import { parseStatus } from "@/lib/status";
import { getPendingInvitations } from "@/lib/team";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const OnboardingDonePage = async ({
    params,
}: PageProps<"/onboarding/[orgSlug]/done">) => {
    const { orgSlug } = await params;
    const { organization, role } = await getMembership(orgSlug);
    const project = await db.project.findFirst({
        where: { organizationId: organization.id },
        include: { _count: { select: { tasks: true } } },
    });
    const invitations = await getPendingInvitations(organization.id);

    return (
        <>
            <OnboardingSteps current={3} />
            <Card className="w-full max-w-150 gap-0 rounded-lg border border-border p-0 text-[13px] ring-0">
                <div className="flex flex-col gap-5 p-7">
                    <div className="flex items-center gap-3">
                        <OrgLogo
                            name={organization.name}
                            logo={organization.logo}
                            color={organization.color}
                        />
                        <div>
                            <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                                {organization.name} Is Ready
                            </h1>
                            <p className="mt-0.5 text-muted-foreground">
                                You&apos;re The <RoleBadge role={role} />.
                                Switch Organizations From The Top Of The
                                Sidebar.
                            </p>
                        </div>
                    </div>
                    <div className="rounded-lg border border-border">
                        <div className="flex min-h-13 items-center gap-2.5 px-4 py-2.5">
                            <CheckIcon className="size-4 text-success-text" />
                            <div className="grow">
                                <div className="font-semibold">
                                    Organization
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                    taskforge.app/{organization.slug} · Free
                                    Plan · 3 Seats
                                </div>
                            </div>
                        </div>
                        {project && (
                            <div className="flex min-h-13 items-center gap-2.5 border-t border-border px-4 py-2.5">
                                <CheckIcon className="size-4 text-success-text" />
                                <div className="grow">
                                    <div className="font-semibold">
                                        {project.name}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">
                                        {parseStatus(project.statuses)
                                            .map((status) => status.name)
                                            .join(" → ")}{" "}
                                        · {project._count.tasks} Starter Tasks
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="flex min-h-13 items-center gap-2.5 border-t border-border px-4 py-2.5">
                            <CheckIcon className="size-4 text-success-text" />
                            <div className="grow">
                                <div className="font-semibold">
                                    {invitations.length > 0
                                        ? `${invitations.length} Invite(s) Sent`
                                        : "No Invites Yet"}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                    {invitations.length > 0
                                        ? invitations
                                              .map(
                                                  (invitation) =>
                                                      invitation.email,
                                              )
                                              .join(", ")
                                        : "Invite People Later From Team & Roles"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-end gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
                    <Button
                        asChild
                        className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
                    >
                        <Link href={`/${organization.slug}`}>
                            Go To {organization.name}
                            <ArrowRightIcon />
                        </Link>
                    </Button>
                </div>
            </Card>
        </>
    );
};

export default OnboardingDonePage;
