export function Brand() {
    return (
        <div className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.01em]">
            <span className="inline-flex size-6.5 items-center justify-center rounded-[7px] bg-foreground text-background">
                <svg
                    viewBox="0 0 24 24"
                    className="size-3.5 fill-none stroke-current stroke-[2.4]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M6 7h12 M12 7v11 M16 14l3 3" />
                </svg>
            </span>
            TaskForge
        </div>
    );
}
