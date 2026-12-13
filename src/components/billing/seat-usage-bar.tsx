import { cn } from "@/lib/utils";

type SeatUsageBarProps = {
    percent: number;
    size?: "sm" | "lg";
    fullTone?: "danger" | "warning";
    className?: string;
};

export function SeatUsageBar({
    percent,
    size = "sm",
    fullTone = "danger",
    className,
}: SeatUsageBarProps) {
    let fill = "bg-primary";
    if (percent >= 100) {
        fill = fullTone === "danger" ? "bg-destructive" : "bg-warning";
    } else if (percent >= 80) {
        fill = "bg-warning";
    }

    return (
        <div
            role="progressbar"
            aria-label="Seats used"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className={cn(
                "flex-1 overflow-hidden rounded-full bg-border",
                size === "lg" ? "h-2" : "h-1.5",
                className,
            )}
        >
            <span
                className={cn("block h-full rounded-full", fill)}
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}
