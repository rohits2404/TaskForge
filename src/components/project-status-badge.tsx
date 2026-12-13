import type { ProjectStatus } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

const statusStyles: Record<
    ProjectStatus,
    { label: string; className: string }
> = {
    ACTIVE: {
        label: "Active",
        className: "border-success-border bg-success-soft text-success-text",
    },
    AT_RISK: {
        label: "At risk",
        className: "border-warning-border bg-warning-soft text-warning-text",
    },
    PAUSED: {
        label: "Paused",
        className: "border-border bg-muted text-foreground-secondary",
    },
    COMPLETED: {
        label: "Completed",
        className: "border-transparent bg-primary-soft text-primary-text",
    },
    ARCHIVED: {
        label: "Archived",
        className: "border-border bg-muted text-foreground-secondary",
    },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
    const style = statusStyles[status];

    return (
        <span
            className={cn(
                "inline-flex h-5 items-center gap-1.25 rounded-full border px-1.75 text-[11px] font-medium whitespace-nowrap",
                style.className,
            )}
        >
            <span className="size-1.75 rounded-full bg-current" />
            {style.label}
        </span>
    );
}
