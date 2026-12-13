type PanelProps = {
    title: React.ReactNode;
    action?: React.ReactNode;
    children: React.ReactNode;
};

export function Panel({ title, action, children }: PanelProps) {
    return (
        <section className="min-w-0 rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">{title}</span>
                {action}
            </div>
            {children}
        </section>
    );
}
