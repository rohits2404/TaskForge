import { CommandMenu } from "@/components/app/command-menu";
import { MobileNav } from "@/components/app/mobile-nav";
import { NotificationBell } from "@/components/app/notification-bell";
import { OrganizationOption } from "@/components/app/org-switcher";
import { Sidebar } from "@/components/app/sidebar";
import { TopBar } from "@/components/app/top-bar";
import { planLabel } from "@/lib/billing";
import { getMyTasks } from "@/lib/dashboard";
import { timeAgo } from "@/lib/format";
import { getNotifications } from "@/lib/notifications";
import { getMembership, getMemberships, roleLabels } from "@/lib/organizations";
import { getSidebarProjects } from "@/lib/projects";
import { requireSession } from "@/lib/session";
import { formatTaskKey } from "@/lib/status";
import React from "react";

const OrganizationLayout = async ({
    children,
    params,
}: LayoutProps<"/[orgSlug]">) => {
    const { orgSlug } = await params;
    const { organization, userId, role } = await getMembership(orgSlug);
    const memberships = await getMemberships(userId);
    const { user } = await requireSession();
    const projects = await getSidebarProjects(organization.id);
    const myTasks = await getMyTasks(organization.id, userId);
    const notifications = await getNotifications(organization, user, role);

    const organizations: OrganizationOption[] = memberships.map(
        (membership) => ({
            slug: membership.organization.slug,
            name: membership.organization.name,
            logo: membership.organization.logo,
            color: membership.organization.color,
            role: membership.role,
            roleLabel: roleLabels[membership.role],
            memberCount: membership.organization._count.members,
            planLabel: planLabel(membership.organization.subscription),
        }),
    );
    const current =
        organizations.find((option) => option.slug === organization.slug) ??
        organizations[0];

    return (
        <div className="flex h-svh">
            <Sidebar
                current={current}
                organizations={organizations}
                projects={projects}
                user={user}
                className="max-[820px]:hidden"
            />
            <div className="flex min-w-0 flex-1 flex-col">
                <TopBar
                    organizationName={organization.name}
                    menu={
                        <MobileNav>
                            <Sidebar
                                current={current}
                                organizations={organizations}
                                projects={projects}
                                user={user}
                                className="w-full border-r-0"
                            />
                        </MobileNav>
                    }
                >
                    <CommandMenu
                        orgSlug={organization.slug}
                        projects={projects}
                        tasks={myTasks.slice(0, 6).map((task) => ({
                            key: formatTaskKey(
                                organization.taskPrefix,
                                task.number,
                            ),
                            title: task.title,
                            projectId: task.projectId,
                        }))}
                        organizations={organizations}
                    />
                    <NotificationBell
                        orgSlug={organization.slug}
                        notifications={notifications.map((item) => ({
                            id: item.id,
                            actorName: item.actorName,
                            actorColor: item.actorColor,
                            actorImage: item.actorImage,
                            text: item.text,
                            time: timeAgo(item.createdAt),
                            unread: item.unread,
                            href: item.href,
                        }))}
                    />
                </TopBar>
                <main className="min-h-0 flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default OrganizationLayout;
