import type { Priority } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

const priorityStyles: Record<Priority, { label: string; dot: string }> = {
    URGENT: { label: "Urgent", dot: "bg-[#DC2626]" },
    HIGH: { label: "High", dot: "bg-[#EA580C]" },
    MEDIUM: { label: "Medium", dot: "bg-[#CA8A04]" },
    LOW: { label: "Low", dot: "bg-[#A1A1AA]" },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
    const style = priorityStyles[priority];

    return (
        <span
            className={cn(
                "inline-flex h-5 items-center gap-1 rounded-sm border border-border bg-card px-1.5 text-[11px] font-medium whitespace-nowrap text-foreground-secondary",
                priority === "URGENT" &&
                    "border-destructive-border bg-destructive-soft text-destructive-text",
            )}
        >
            <span className={cn("size-1.5 rounded-full", style.dot)} />
            {style.label}
        </span>
    );
}
