"use client";

import { ChevronDownIcon, LockIcon, XIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { Priority } from "@/generated/prisma/client";
import { RoleBadge } from "../role-badge";
import { Button } from "../ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { UserAvatar } from "../user-avatar";
import type { BoardStatus } from "@/lib/status";
import { SheetTitle } from "../ui/sheet";
import type { TaskDetail } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import type { TaskChanges } from "@/lib/validations/task";
import { moveTask, updateTask } from "@/lib/actions/board";

const priorities: { value: Priority; label: string }[] = [
    { value: "URGENT", label: "Urgent" },
    { value: "HIGH", label: "High" },
    { value: "MEDIUM", label: "Medium" },
    { value: "LOW", label: "Low" },
];

const chipClasses =
    "inline-flex h-[30px] items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium whitespace-nowrap text-foreground-secondary shadow-xs hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60";
const chipOnClasses =
    "border-primary bg-primary-soft text-primary-text hover:bg-primary-soft hover:text-primary-text";

function toInputDate(date: Date | null) {
    if (!date) return "";
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function relativeDue(date: Date | null) {
    if (!date) return "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);
    const days = Math.round((day.getTime() - today.getTime()) / 86400000);
    if (days < 0) return `Overdue By ${-days} ${days === -1 ? "Day" : "Days"}`;
    if (days === 0) return "Due Today";
    if (days === 1) return "Tomorrow";
    return `In ${days} Days`;
}

type TaskFieldsProps = {
    orgSlug: string;
    task: TaskDetail;
    statuses: BoardStatus[];
    members: { id: string; name: string; color: string | null }[];
    canEdit: boolean;
};

export function TaskFields({
    orgSlug,
    task,
    statuses,
    members,
    canEdit,
}: TaskFieldsProps) {
    const [pending, startTransition] = useTransition();
    const [newLabel, setNewLabel] = useState("");

    function save(changes: TaskChanges) {
        startTransition(async () => {
            const result = await updateTask(orgSlug, task.id, changes);
            if (result.error) toast.error(result.error);
        });
    }

    function move(statusKey: string) {
        startTransition(async () => {
            const result = await moveTask(orgSlug, task.id, statusKey);
            if (!result.ok) toast.error("Couldn't Move The Task. Try Again.");
        });
    }

    function addLabel() {
        const label = newLabel.trim();
        if (!label || task.labels.includes(label)) return;
        save({ labels: [...task.labels, label] });
        setNewLabel("");
    }

    return (
        <div aria-busy={pending}>
            <SheetTitle asChild>
                <input
                    key={task.title}
                    defaultValue={task.title}
                    readOnly={!canEdit}
                    aria-label="Task title"
                    onBlur={(event) => {
                        const title = event.target.value.trim();
                        if (canEdit && title !== task.title) save({ title });
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className="-mx-1.75 mb-3.5 w-[calc(100%+14px)] rounded-md border border-transparent bg-transparent px-1.5 py-1 text-[13px] font-semibold tracking-[-0.01em] outline-none hover:border-border read-only:hover:border-transparent focus:border-primary focus:ring-3 focus:ring-ring/30"
                />
            </SheetTitle>
            <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5">
                <span className="text-xs font-medium text-muted-foreground">
                    Status
                </span>
                <div className="flex flex-wrap gap-1.5">
                    {statuses.map((status) => (
                        <button
                            key={status.key}
                            type="button"
                            onClick={() => move(status.key)}
                            className={cn(
                                chipClasses,
                                status.key === task.statusKey && chipOnClasses,
                            )}
                        >
                            <span
                                className="size-1.75 rounded-full"
                                style={{ backgroundColor: status.color }}
                            />
                            {status.name}
                        </button>
                    ))}
                </div>

                <span className="text-xs font-medium text-muted-foreground">
                    Priority
                </span>
                <div className="flex flex-wrap gap-1.5">
                    {priorities.map((priority) => (
                        <button
                            key={priority.value}
                            type="button"
                            disabled={!canEdit}
                            onClick={() => save({ priority: priority.value })}
                            className={cn(
                                chipClasses,
                                priority.value === task.priority &&
                                    chipOnClasses,
                            )}
                        >
                            {priority.label}
                        </button>
                    ))}
                </div>

                <span className="text-xs font-medium text-muted-foreground">
                    Assignee
                </span>
                <div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild disabled={!canEdit}>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7.5 text-xs"
                            >
                                {task.assignee ? (
                                    <>
                                        <UserAvatar
                                            name={task.assignee.name}
                                            color={task.assignee.color}
                                            size="xs"
                                        />
                                        {task.assignee.name}
                                    </>
                                ) : (
                                    "Unassigned"
                                )}
                                <ChevronDownIcon />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="min-w-56">
                            <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                                Assign To
                            </DropdownMenuLabel>
                            {members.map((member) => (
                                <DropdownMenuItem
                                    key={member.id}
                                    onSelect={() =>
                                        save({ assigneeId: member.id })
                                    }
                                >
                                    <UserAvatar
                                        name={member.name}
                                        color={member.color}
                                        size="xs"
                                        decorative
                                    />
                                    {member.name}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <span className="text-xs font-medium text-muted-foreground">
                    Due Date
                </span>
                <div className="flex items-center gap-2">
                    <input
                        type="date"
                        key={toInputDate(task.dueDate)}
                        defaultValue={toInputDate(task.dueDate)}
                        disabled={!canEdit}
                        aria-label="Due date"
                        onChange={(event) =>
                            save({
                                dueDate:
                                    event.target.value === ""
                                        ? null
                                        : event.target.value,
                            })
                        }
                        className="h-7.5 w-40 rounded-md border border-border bg-card px-2.25 text-[12.5px] shadow-xs disabled:opacity-60"
                    />
                    <span className="text-[11px] text-muted-foreground">
                        {relativeDue(task.dueDate)}
                    </span>
                </div>

                <span className="text-xs font-medium text-muted-foreground">
                    Labels
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                    {task.labels.map((label) => (
                        <span
                            key={label}
                            className="inline-flex h-5 items-center gap-1 rounded-sm bg-muted px-1.5 text-[11px] text-foreground-secondary"
                        >
                            {label}
                            {canEdit && (
                                <button
                                    type="button"
                                    aria-label={`Remove ${label}`}
                                    onClick={() =>
                                        save({
                                            labels: task.labels.filter(
                                                (item) => item !== label,
                                            ),
                                        })
                                    }
                                >
                                    <XIcon className="size-3" />
                                </button>
                            )}
                        </span>
                    ))}
                    {task.labels.length === 0 && !canEdit && (
                        <span className="text-xs text-muted-foreground">
                            None
                        </span>
                    )}
                    {canEdit && (
                        <input
                            value={newLabel}
                            onChange={(event) =>
                                setNewLabel(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (event.key === "Enter") addLabel();
                            }}
                            placeholder="Add label"
                            aria-label="Add label"
                            className="h-5 w-20 bg-transparent text-[11px] outline-none placeholder:text-muted-foreground"
                        />
                    )}
                </div>
            </div>
            {!canEdit && (
                <div className="mt-3.5 flex items-center gap-2 rounded-md border border-dashed border-input bg-subtle px-2.5 py-2 text-xs text-foreground-secondary">
                    <LockIcon className="size-3.5 shrink-0" />
                    <span>
                        As A <b>Member</b> You Can Move This Task And Comment.
                        Editing Priority, Assignee Or Due Date Requires{" "}
                        <RoleBadge role="manager" />.
                    </span>
                </div>
            )}
        </div>
    );
}
