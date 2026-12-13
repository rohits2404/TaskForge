"use client";

import { cn } from "@/lib/utils";
import { OrganizationOption, OrgSwitcher } from "./org-switcher";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

type SidebarProps = {
    current: OrganizationOption;
    organizations: OrganizationOption[];
    projects: { id: string; name: string; color: string }[];
    user: {
        name: string;
        email: string;
        image?: string | null;
        color?: string | null;
    };
    className?: string;
};

export function Sidebar({
    current,
    organizations,
    projects,
    user,
    className,
}: SidebarProps) {
    return (
        <aside
            className={cn(
                "flex h-full w-60 shrink-0 flex-col border-r border-border bg-subtle",
                className,
            )}
        >
            <div className="px-2 pt-2.5 pb-1.5">
                <OrgSwitcher current={current} organizations={organizations} />
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-1">
                <SidebarNav
                    orgSlug={current.slug}
                    memberCount={current.memberCount}
                    role={current.role}
                    projects={projects}
                />
            </div>
            <div className="border-t border-border p-2">
                <UserMenu
                    user={user}
                    role={current.role}
                    orgSlug={current.slug}
                />
            </div>
        </aside>
    );
}
