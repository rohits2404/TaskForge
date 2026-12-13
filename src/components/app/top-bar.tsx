"use client";

import { ChevronRightIcon } from "lucide-react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
    projects: "Projects",
    board: "Board",
    team: "Team & Roles",
    audit: "Audit Log",
    billing: "Billing",
    settings: "Settings",
};

type TopBarProps = {
    organizationName: string;
    menu?: React.ReactNode;
    children?: React.ReactNode;
};

export function TopBar({ organizationName, menu, children }: TopBarProps) {
    const pathname = usePathname();
    const section = pathname.split("/")[2] ?? "";
    const title = pageTitles[section] ?? "Dashboard";

    return (
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background pr-3.5 pl-6 max-[820px]:pr-2.5 max-[820px]:pl-2.5">
            {menu}
            <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-muted-foreground">
                <span className="max-[820px]:hidden">{organizationName}</span>
                <ChevronRightIcon className="size-3 max-[820px]:hidden" />
                <b className="truncate font-semibold text-foreground">
                    {title}
                </b>
            </div>
            <div className="grow" />
            {children}
        </header>
    );
}
