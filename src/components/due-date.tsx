import { CalendarIcon } from "lucide-react";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function daysUntil(date: Date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);
    return Math.round(
        (day.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
    );
}

type DueDateProps = {
    date: Date;
    done?: boolean;
    className?: string;
};

export function DueDate({ date, done = false, className }: DueDateProps) {
    const days = daysUntil(date);

    return (
        <span
            className={cn(
                "inline-flex items-center gap-0.75 text-[11px] whitespace-nowrap text-muted-foreground",
                !done && days < 0 && "font-medium text-destructive-text",
                !done && days >= 0 && days <= 1 && "text-warning-text",
                className,
            )}
        >
            <CalendarIcon className="size-3" />
            {days === 0 ? "Today" : formatShortDate(date)}
        </span>
    );
}
