import { cn } from "@/lib/utils";
import { Panel } from "./panel";

type CompletedChartProps = {
    days: { label: string; count: number; isToday: boolean }[];
};

export function CompletedChart({ days }: CompletedChartProps) {
    const total = days.reduce((sum, day) => sum + day.count, 0);

    return (
        <Panel
            title="Team Completed · Last 7 Days"
            action={
                <span className="text-xs text-muted-foreground tabular-nums">
                    {total} Total
                </span>
            }
        >
            <div
                role="img"
                aria-label="Tasks completed per day over the last 7 days"
                className="flex h-26 items-end gap-2 px-4 pt-3"
            >
                {days.map((day) => (
                    <div
                        key={day.label}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                            {day.count}
                        </span>
                        <div
                            className={cn(
                                "w-full max-w-7 rounded-t-lg rounded-b-[2px] bg-border",
                                day.isToday && "bg-primary",
                            )}
                            style={{ height: day.count * 10 + 4 }}
                        />
                        <span className="pb-2.5 text-[11px] text-muted-foreground">
                            {day.label}
                        </span>
                    </div>
                ))}
            </div>
        </Panel>
    );
}
