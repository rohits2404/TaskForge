"use client";

import { ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const selectClasses =
    "h-[30px] min-w-[140px] cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-[9px] text-[12.5px] shadow-xs outline-none focus:border-primary focus:ring-3 focus:ring-ring/30";

type ProjectFiltersProps = {
    owners: { id: string; name: string }[];
};

export function ProjectFilters({ owners }: ProjectFiltersProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [filters, setFilters] = useState({
        q: searchParams.get("q") ?? "",
        status: searchParams.get("status") ?? "",
        owner: searchParams.get("owner") ?? "",
    });
    const hasFilters =
        filters.q !== "" || filters.status !== "" || filters.owner !== "";

    function update(name: keyof typeof filters, value: string) {
        const next = { ...filters, [name]: value };
        setFilters(next);

        const params = new URLSearchParams();
        if (next.q) params.set("q", next.q);
        if (next.status) params.set("status", next.status);
        if (next.owner) params.set("owner", next.owner);
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }

    function clear() {
        setFilters({ q: "", status: "", owner: "" });
        router.replace(pathname, { scroll: false });
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
                <SearchIcon className="pointer-events-none absolute left-2.25 size-3.5 text-muted-foreground" />
                <input
                    type="search"
                    value={filters.q}
                    onChange={(event) => update("q", event.target.value)}
                    placeholder="Search Projects Or Clients"
                    aria-label="Search projects"
                    className="h-7.5 w-65 rounded-md border border-border bg-card pr-2.25 pl-7.5 text-[12.5px] shadow-xs outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/30"
                />
            </div>
            <div className="relative flex items-center">
                <select
                    value={filters.status}
                    onChange={(event) => update("status", event.target.value)}
                    aria-label="Filter by status"
                    className={selectClasses}
                >
                    <option value="">All Active</option>
                    <option value="active">Active</option>
                    <option value="risk">At Risk</option>
                    <option value="paused">Paused</option>
                    <option value="done">Completed</option>
                    <option value="archived">Archived</option>
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
            </div>
            {owners.length > 1 && (
                <div className="relative flex items-center">
                    <select
                        value={filters.owner}
                        onChange={(event) =>
                            update("owner", event.target.value)
                        }
                        aria-label="Filter by owner"
                        className={selectClasses}
                    >
                        <option value="">Any Owner</option>
                        {owners.map((person) => (
                            <option key={person.id} value={person.id}>
                                {person.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
                </div>
            )}
            {hasFilters && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clear}
                    className="h-7.5 text-xs"
                >
                    <XIcon />
                    Clear Filters
                </Button>
            )}
        </div>
    );
}
