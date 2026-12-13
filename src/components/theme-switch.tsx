"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const selectedLight =
    "border-primary bg-primary-soft ring-1 ring-primary dark:border-border dark:bg-card dark:ring-0";
const selectedDark =
    "dark:border-primary dark:bg-primary-soft dark:ring-1 dark:ring-primary";

export function AppearanceCard() {
    const { setTheme } = useTheme();

    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">Appearance</span>
                <span className="text-xs text-muted-foreground">
                    Personal · Also In Your User Menu
                </span>
            </div>
            <div className="flex gap-2 p-4">
                <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={cn(
                        "flex flex-1 flex-col items-start gap-0.5 rounded-lg border border-border bg-card px-3 py-2.5 text-left shadow-xs hover:border-input",
                        selectedLight,
                    )}
                >
                    <span className="flex items-center gap-1.5 font-semibold">
                        <SunIcon className="size-4" />
                        Light
                    </span>
                    <span className="text-xs text-muted-foreground">
                        Default
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={cn(
                        "flex flex-1 flex-col items-start gap-0.5 rounded-lg border border-border bg-card px-3 py-2.5 text-left shadow-xs hover:border-input",
                        selectedDark,
                    )}
                >
                    <span className="flex items-center gap-1.5 font-semibold">
                        <MoonIcon className="size-4" />
                        Dark
                    </span>
                    <span className="text-xs text-muted-foreground">
                        Easier At Night
                    </span>
                </button>
            </div>
        </section>
    );
}

export function ThemeSegment() {
    const { setTheme } = useTheme();

    return (
        <span className="inline-flex rounded-md border border-border bg-subtle p-0.5 text-[11px] font-medium">
            <button
                type="button"
                onClick={() => setTheme("light")}
                className="rounded-[5px] px-2 py-0.5 text-muted-foreground not-dark:bg-card not-dark:text-foreground not-dark:shadow-xs"
            >
                Light
            </button>
            <button
                type="button"
                onClick={() => setTheme("dark")}
                className="rounded-[5px] px-2 py-0.5 text-muted-foreground dark:bg-card dark:text-foreground dark:shadow-xs"
            >
                Dark
            </button>
        </span>
    );
}
