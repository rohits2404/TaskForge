import { cn } from "@/lib/utils";

const steps = ["Create Organization", "Invite Team", "Done"];

export function OnboardingSteps({ current }: { current: number }) {
    return (
        <ol
            aria-label="Onboarding progress"
            className="flex flex-wrap items-center justify-center gap-1.5"
        >
            {steps.map((label, index) => {
                const number = index + 1;
                const isCurrent = number === current;
                const isDone = number < current;

                return (
                    <li
                        key={label}
                        aria-current={isCurrent ? "step" : undefined}
                        className={cn(
                            "flex items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-xs font-medium text-muted-foreground",
                            isCurrent &&
                                "bg-card text-foreground shadow-xs ring-1 ring-border ring-inset",
                        )}
                    >
                        <span
                            className={cn(
                                "inline-flex size-5 items-center justify-center rounded-full border border-input bg-card text-[11px]",
                                isCurrent &&
                                    "border-primary bg-primary text-white",
                                isDone &&
                                    "border-success bg-success text-white",
                            )}
                        >
                            {isDone ? "✓" : number}
                        </span>
                        {label}
                    </li>
                );
            })}
        </ol>
    );
}
