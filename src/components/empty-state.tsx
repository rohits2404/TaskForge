import { cn } from "@/lib/utils";

type EmptyStateProps = {
    icon: React.ReactNode;
    title: string;
    body: string;
    children?: React.ReactNode;
    className?: string;
};

export function EmptyState({
    icon,
    title,
    body,
    children,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center gap-1.5 px-6 py-14 text-center",
                className,
            )}
        >
            <div className="mb-2 flex size-11 items-center justify-center rounded-[10px] border border-border bg-subtle text-muted-foreground shadow-xs [&_svg]:size-5">
                {icon}
            </div>
            <h3 className="text-sm font-semibold">{title}</h3>
            <p className="max-w-95 text-muted-foreground">{body}</p>
            {children && (
                <div className="mt-2 flex items-center gap-2">{children}</div>
            )}
        </div>
    );
}
