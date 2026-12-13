"use client";

import { can, PermissionRequest } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import {
    CreditCardIcon,
    FolderIcon,
    HistoryIcon,
    KanbanIcon,
    LayoutDashboardIcon,
    LockIcon,
    LucideIcon,
    SlidersVerticalIcon,
    UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

type NavItem = {
    label: string;
    path: string;
    icon: LucideIcon;
    count?: number;
    permission?: PermissionRequest;
    lockedReason?: string;
};

type SidebarNavProps = {
    orgSlug: string;
    memberCount: number;
    role: string;
    projects: { id: string; name: string; color: string }[];
};

export function SidebarNav({
    orgSlug,
    memberCount,
    role,
    projects,
}: SidebarNavProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentProject = pathname.endsWith("/board")
        ? searchParams.get("project")
        : null;
    const base = `/${orgSlug}`;

    const items: NavItem[] = [
        { label: "Dashboard", path: base, icon: LayoutDashboardIcon },
        {
            label: "Projects",
            path: `${base}/projects`,
            icon: FolderIcon,
            count: projects.length,
        },
        { label: "Board", path: `${base}/board`, icon: KanbanIcon },
        {
            label: "Team & Roles",
            path: `${base}/team`,
            icon: UsersIcon,
            count: memberCount,
        },
        {
            label: "Audit Log",
            path: `${base}/audit`,
            icon: HistoryIcon,
            permission: { auditLog: ["read"] },
            lockedReason: "Requires Manager",
        },
        {
            label: "Billing",
            path: `${base}/billing`,
            icon: CreditCardIcon,
            permission: { billing: ["manage"] },
            lockedReason: "Requires Owner",
        },
        {
            label: "Settings",
            path: `${base}/settings`,
            icon: SlidersVerticalIcon,
        },
    ];

    return (
        <nav aria-label="Main" className="flex flex-col gap-px">
            {items.map((item) => {
                const isActive =
                    item.path === base
                        ? pathname === base
                        : pathname.startsWith(item.path);
                const isLocked = item.permission
                    ? !can(role, item.permission)
                    : false;

                return (
                    <Link
                        key={item.path}
                        href={item.path}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                            "group flex h-8 items-center gap-2.25 rounded-md px-2 font-medium text-foreground-secondary hover:bg-muted hover:text-foreground",
                            isActive &&
                                "bg-card text-foreground shadow-xs ring-1 ring-border ring-inset hover:bg-card",
                        )}
                    >
                        <item.icon
                            className={cn(
                                "size-4 text-muted-foreground group-hover:text-foreground",
                                isActive && "text-foreground",
                            )}
                        />
                        <span className="grow truncate">{item.label}</span>
                        {isLocked && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span className="inline-flex">
                                        <LockIcon
                                            className="size-3 text-muted-foreground"
                                            aria-label={item.lockedReason}
                                        />
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent side="right">
                                    {item.lockedReason}
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {!isLocked && item.count !== undefined && (
                            <span className="text-[11px] font-medium text-muted-foreground">
                                {item.count}
                            </span>
                        )}
                    </Link>
                );
            })}
            <div className="px-2 pt-3.5 pb-1 text-[11px] font-medium text-muted-foreground">
                Projects
            </div>
            {projects.map((project) => (
                <Link
                    key={project.id}
                    href={`${base}/board?project=${project.id}`}
                    aria-current={
                        currentProject === project.id ? "page" : undefined
                    }
                    className={cn(
                        "flex h-8 items-center gap-2.25 rounded-md px-2 font-medium text-foreground-secondary hover:bg-muted hover:text-foreground",
                        currentProject === project.id &&
                            "bg-card text-foreground shadow-xs ring-1 ring-border ring-inset hover:bg-card",
                    )}
                >
                    <span
                        className="size-2 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: project.color }}
                    />
                    <span className="truncate">{project.name}</span>
                </Link>
            ))}
            {projects.length === 0 && (
                <div className="px-2 py-1 text-xs text-muted-foreground">
                    No Projects Yet
                </div>
            )}
        </nav>
    );
}
