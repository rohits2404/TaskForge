"use client";

import { ChevronDownIcon, SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const selectClasses =
    "h-[30px] min-w-[140px] cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-[9px] text-[12.5px] shadow-xs outline-none focus:border-primary focus:ring-3 focus:ring-ring/30";

const chips = [
    { key: "", label: "All Events", countKey: "all" },
    { key: "team", label: "Team", countKey: "team" },
    { key: "projects", label: "Projects", countKey: "projects" },
    { key: "tasks", label: "Tasks", countKey: "tasks" },
    { key: "billing", label: "Billing", countKey: "billing" },
    { key: "settings", label: "Settings", countKey: "settings" },
];

function useSetParam() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    return function setParam(name: string, value: string) {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set(name, value);
        } else {
            params.delete(name);
        }
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    };
}

export function AuditRangeSelect() {
    const searchParams = useSearchParams();
    const setParam = useSetParam();

    return (
        <div className="relative flex items-center">
            <select
                value={searchParams.get("range") ?? "90"}
                onChange={(event) => setParam("range", event.target.value)}
                aria-label="Date range"
                className={cn(selectClasses, "h-9 text-[13px]")}
            >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
        </div>
    );
}

type AuditFiltersProps = {
    actors: { id: string; name: string }[];
    counts: Record<string, number>;
};

export function AuditFilters({ actors, counts }: AuditFiltersProps) {
    const searchParams = useSearchParams();
    const setParam = useSetParam();
    const [query, setQuery] = useState(searchParams.get("q") ?? "");
    const category = searchParams.get("category") ?? "";

    return (
        <>
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex items-center">
                    <SearchIcon className="pointer-events-none absolute left-2.25 size-3.5 text-muted-foreground" />
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setParam("q", event.target.value);
                        }}
                        placeholder="Search Events, Targets, Actions"
                        aria-label="Search audit log"
                        className="h-7.5 w-65 rounded-md border border-border bg-card pr-2.25 pl-7.5 text-[12.5px] shadow-xs outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/30"
                    />
                </div>
                <div className="relative flex items-center">
                    <select
                        value={searchParams.get("actor") ?? ""}
                        onChange={(event) =>
                            setParam("actor", event.target.value)
                        }
                        aria-label="Filter by actor"
                        className={selectClasses}
                    >
                        <option value="">All Actors</option>
                        {actors.map((actor) => (
                            <option key={actor.id} value={actor.id}>
                                {actor.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
                </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
                {chips.map((chip) => (
                    <button
                        key={chip.label}
                        type="button"
                        aria-pressed={category === chip.key}
                        onClick={() => setParam("category", chip.key)}
                        className={cn(
                            "inline-flex h-7.5 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium whitespace-nowrap text-foreground-secondary shadow-xs hover:bg-muted hover:text-foreground",
                            category === chip.key &&
                                "border-primary bg-primary-soft text-primary-text hover:bg-primary-soft hover:text-primary-text",
                        )}
                    >
                        {chip.label}
                        <span
                            className={cn(
                                "text-[11px] text-muted-foreground tabular-nums",
                                category === chip.key && "text-primary-text",
                            )}
                        >
                            {counts[chip.countKey] ?? 0}
                        </span>
                    </button>
                ))}
            </div>
        </>
    );
}
