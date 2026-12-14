"use client";

import {
    ArrowUpDownIcon,
    CheckSquareIcon,
    FolderIcon,
    LayoutGridIcon,
    MailIcon,
    MoonIcon,
    PlusIcon,
    SearchIcon,
    SunIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandShortcut,
} from "../ui/command";
import { switchOrganization } from "@/lib/actions/app";

const pages = [
    { label: "Dashboard", path: "" },
    { label: "Projects", path: "/projects" },
    { label: "Board", path: "/board" },
    { label: "Team & Roles", path: "/team" },
    { label: "Audit Log", path: "/audit" },
    { label: "Billing", path: "/billing" },
    { label: "Settings", path: "/settings" },
];

export type CommandMenuProps = {
    orgSlug: string;
    projects: { id: string; name: string }[];
    tasks: { key: string; title: string; projectId: string }[];
    organizations: { slug: string; name: string; roleLabel: string }[];
};

export function CommandMenu({
    orgSlug,
    projects,
    tasks,
    organizations,
}: CommandMenuProps) {
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const { resolvedTheme, setTheme } = useTheme();

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (
                typeof event.key === "string" &&
                event.key.toLowerCase() === "k" &&
                (event.metaKey || event.ctrlKey)
            ) {
                event.preventDefault();
                setOpen((current) => !current);
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    function run(action: () => void) {
        setOpen(false);
        action();
    }

    function go(path: string) {
        run(() => router.push(`/${orgSlug}${path}`));
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-9 w-65 items-center gap-2 rounded-md border border-border bg-card px-3 text-left text-[13px] text-muted-foreground shadow-xs hover:bg-muted max-[820px]:hidden"
            >
                <SearchIcon className="size-4" />
                <span className="grow">Search Or Jump To…</span>
                <kbd className="rounded border border-border bg-subtle px-1.5 font-mono text-[11px]">
                    ⌘K
                </kbd>
            </button>
            <Button
                variant="ghost"
                size="icon"
                aria-label="Search"
                onClick={() => setOpen(true)}
                className="min-[821px]:hidden"
            >
                <SearchIcon />
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    showCloseButton={false}
                    className="top-1/3 translate-y-0 overflow-hidden rounded-xl p-0"
                >
                    <DialogTitle className="sr-only">
                        Search And Commands
                    </DialogTitle>
                    <Command>
                        <CommandInput placeholder="Search Tasks, Projects, Pages, Actions…" />
                        <CommandList>
                            <CommandEmpty>No Results.</CommandEmpty>
                            <CommandGroup heading="Pages">
                                {pages.map((page) => (
                                    <CommandItem
                                        key={page.label}
                                        onSelect={() => go(page.path)}
                                    >
                                        <LayoutGridIcon />
                                        {page.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            <CommandGroup heading="Projects">
                                {projects.map((project) => (
                                    <CommandItem
                                        key={project.id}
                                        onSelect={() =>
                                            go(`/board?project=${project.id}`)
                                        }
                                    >
                                        <FolderIcon />
                                        {project.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            {tasks.length > 0 && (
                                <CommandGroup heading="Your Open Tasks">
                                    {tasks.map((task) => (
                                        <CommandItem
                                            key={task.key}
                                            value={`${task.key} ${task.title}`}
                                            onSelect={() =>
                                                go(
                                                    `/board?project=${task.projectId}&task=${task.key}`,
                                                )
                                            }
                                        >
                                            <CheckSquareIcon />
                                            <span className="truncate">
                                                {task.title}
                                            </span>
                                            <CommandShortcut>
                                                {task.key}
                                            </CommandShortcut>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            )}
                            <CommandGroup heading="Actions">
                                <CommandItem
                                    onSelect={() => go("/projects?new=1")}
                                >
                                    <PlusIcon />
                                    Create Project
                                </CommandItem>
                                <CommandItem onSelect={() => go("/team")}>
                                    <MailIcon />
                                    Invite Member
                                </CommandItem>
                                <CommandItem
                                    onSelect={() =>
                                        run(() =>
                                            setTheme(
                                                resolvedTheme === "dark"
                                                    ? "light"
                                                    : "dark",
                                            ),
                                        )
                                    }
                                >
                                    {resolvedTheme === "dark" ? (
                                        <SunIcon />
                                    ) : (
                                        <MoonIcon />
                                    )}
                                    Switch To{" "}
                                    {resolvedTheme === "dark"
                                        ? "light"
                                        : "dark"}{" "}
                                    Theme
                                </CommandItem>
                                {organizations
                                    .filter(
                                        (organization) =>
                                            organization.slug !== orgSlug,
                                    )
                                    .map((organization) => (
                                        <CommandItem
                                            key={organization.slug}
                                            onSelect={() =>
                                                run(() =>
                                                    switchOrganization(
                                                        organization.slug,
                                                    ),
                                                )
                                            }
                                        >
                                            <ArrowUpDownIcon />
                                            Switch To {organization.name}
                                            <CommandShortcut>
                                                {organization.roleLabel}
                                            </CommandShortcut>
                                        </CommandItem>
                                    ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </DialogContent>
            </Dialog>
        </>
    );
}
