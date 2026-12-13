import { cn } from "@/lib/utils";

type StatCardProps = {
    label: string;
    icon: React.ReactNode;
    value: string;
    sub: string;
    tone?: "default" | "danger" | "warn";
    children?: React.ReactNode;
};

export function StatCard({
    label,
    icon,
    value,
    sub,
    tone = "default",
    children,
}: StatCardProps) {
    return (
        <div className="rounded-lg border border-border bg-card px-4 py-3.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground [&_svg]:size-3.5">
                {icon}
                {label}
            </div>
            <div className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] tabular-nums max-[820px]:text-xl/7.5">
                {value}
            </div>
            <div
                className={cn(
                    "mt-0.5 text-xs text-muted-foreground",
                    tone === "danger" && "text-destructive-text",
                    tone === "warn" && "text-warning-text",
                )}
            >
                {sub}
            </div>
            {children}
        </div>
    );
}
