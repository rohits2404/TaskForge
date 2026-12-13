import { KanbanIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatLongDate, greetingFor } from "@/lib/format";

type DashboardHeaderProps = {
    firstName: string;
    organizationName: string;
    orgSlug: string;
    roleLabel: string;
    canCreateProjects: boolean;
};

export function DashboardHeader({
    firstName,
    organizationName,
    orgSlug,
    roleLabel,
    canCreateProjects,
}: DashboardHeaderProps) {
    const now = new Date();
    const article = roleLabel === "Owner" ? "The" : "A";

    return (
        <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                    {greetingFor(now)}, {firstName}
                </h1>
                <p className="mt-0.5 text-muted-foreground">
                    {formatLongDate(now)} · {organizationName} · You&apos;re{" "}
                    {article} {roleLabel}
                </p>
            </div>
            <div className="flex items-center gap-2">
                {canCreateProjects && (
                    <Button asChild variant="outline" className="h-9 px-3.5">
                        <Link href={`/${orgSlug}/projects?new=1`}>
                            <PlusIcon />
                            New Project
                        </Link>
                    </Button>
                )}
                <Button asChild className="h-9 px-3.5 hover:bg-primary-hover">
                    <Link href={`/${orgSlug}/board`}>
                        <KanbanIcon />
                        Open Board
                    </Link>
                </Button>
            </div>
        </div>
    );
}
