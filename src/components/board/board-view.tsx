"use client";

import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    closestCorners,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragOverEvent,
    type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { ChevronDownIcon, SearchIcon, UserIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { Priority } from "@/generated/prisma/client";
import { BoardColumns } from "@/components/board/board-columns";
import { TaskCard } from "@/components/board/task-card";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { Board, BoardTask } from "@/lib/board";
import { formatTaskKey } from "@/lib/status";
import { cn } from "@/lib/utils";
import { moveTask } from "@/lib/actions/board";

function positionBetween(before?: number, after?: number) {
    if (before !== undefined && after !== undefined) {
        return (before + after) / 2;
    }
    if (before !== undefined) {
        return before + 1;
    }
    if (after !== undefined) {
        return after - 1;
    }
    return 1;
}

type BoardViewProps = {
    header: React.ReactNode;
    board: Board;
    taskPrefix: string | null;
    currentUserId: string;
    initialMine: boolean;
    orgSlug: string;
    canCreate: boolean;
};

export function BoardView({
    header,
    board,
    taskPrefix,
    currentUserId,
    initialMine,
    orgSlug,
    canCreate,
}: BoardViewProps) {
    const [query, setQuery] = useState("");
    const [assigneeId, setAssigneeId] = useState("");
    const [priority, setPriority] = useState("");
    const [mine, setMine] = useState(initialMine);
    const [tasks, setTasks] = useState(board.tasks);
    const [serverTasks, setServerTasks] = useState(board.tasks);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [snapshot, setSnapshot] = useState(board.tasks);
    const [, startTransition] = useTransition();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    function openTask(task: BoardTask) {
        const params = new URLSearchParams(searchParams);
        params.set("task", formatTaskKey(taskPrefix, task.number));
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }

    if (board.tasks !== serverTasks) {
        setServerTasks(board.tasks);
        setTasks(board.tasks);
    }

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    function columnOf(id: string) {
        if (id.startsWith("column:")) {
            return id.replace("column:", "");
        }
        return tasks.find((task) => task.id === id)?.statusKey;
    }

    function handleDragStart(event: DragStartEvent) {
        setActiveId(String(event.active.id));
        setSnapshot(tasks);
    }

    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event;
        if (!over) return;
        const fromColumn = columnOf(String(active.id));
        const toColumn = columnOf(String(over.id));
        if (!toColumn || fromColumn === toColumn) return;

        setTasks((current) =>
            current.map((task) =>
                task.id === active.id ? { ...task, statusKey: toColumn } : task,
            ),
        );
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveId(null);
        if (!over) return;

        const oldIndex = tasks.findIndex((task) => task.id === active.id);
        const newIndex = tasks.findIndex((task) => task.id === over.id);
        const reordered =
            newIndex === -1 ? tasks : arrayMove(tasks, oldIndex, newIndex);

        const moved = reordered.find((task) => task.id === active.id);
        const original = snapshot.find((task) => task.id === active.id);
        if (!moved || !original) return;

        const column = reordered.filter(
            (task) => task.statusKey === moved.statusKey,
        );
        const index = column.findIndex((task) => task.id === moved.id);
        const position = positionBetween(
            column[index - 1]?.position,
            column[index + 1]?.position,
        );

        if (original.statusKey === moved.statusKey && oldIndex === newIndex) {
            return;
        }

        setTasks(
            reordered.map((task) =>
                task.id === moved.id ? { ...task, position } : task,
            ),
        );
        const before = snapshot;
        startTransition(async () => {
            const result = await moveTask(
                orgSlug,
                moved.id,
                moved.statusKey,
                position,
            );
            if (!result.ok) {
                setTasks(before);
                toast.error("Couldn't Move The Task. Try Again.");
                return;
            }
            if (original.statusKey !== moved.statusKey) {
                const column = board.statuses.find(
                    (status) => status.key === moved.statusKey,
                );
                toast(
                    `Moved "${moved.title}" to ${column?.name ?? "Another Column"}`,
                    {
                        action: {
                            label: "Undo",
                            onClick: () => {
                                setTasks(before);
                                startTransition(async () => {
                                    await moveTask(
                                        orgSlug,
                                        original.id,
                                        original.statusKey,
                                        original.position,
                                    );
                                });
                            },
                        },
                    },
                );
            }
        });
    }

    const activeTask = tasks.find((task) => task.id === activeId);

    const hasFilters =
        query !== "" || assigneeId !== "" || priority !== "" || mine;
    const search = query.trim().toLowerCase();

    const visibleTasks = tasks.filter((task) => {
        const key = formatTaskKey(taskPrefix, task.number).toLowerCase();
        if (
            search &&
            !task.title.toLowerCase().includes(search) &&
            !key.includes(search)
        ) {
            return false;
        }
        if (assigneeId && task.assigneeId !== assigneeId) {
            return false;
        }
        if (priority && task.priority !== priority) {
            return false;
        }
        if (mine && task.assigneeId !== currentUserId) {
            return false;
        }
        return true;
    });

    function clearFilters() {
        setQuery("");
        setAssigneeId("");
        setPriority("");
        setMine(false);
    }

    const priorities: { value: Priority; label: string }[] = [
        { value: "URGENT", label: "Urgent" },
        { value: "HIGH", label: "High" },
        { value: "MEDIUM", label: "Medium" },
        { value: "LOW", label: "Low" },
    ];

    return (
        <>
            <div className="flex flex-col gap-3 border-b border-border px-6 pt-4 pb-3">
                {header}
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex items-center">
                        <SearchIcon className="pointer-events-none absolute left-2.25 size-3.5 text-muted-foreground" />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Filter By Title Or ID"
                            aria-label="Filter tasks"
                            className="h-7.5 w-65 rounded-md border border-border bg-card pr-2.25 pl-7.5 text-[12.5px] shadow-xs outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/30"
                        />
                    </div>
                    <div className="flex" aria-label="Filter by assignee">
                        {board.people.map((person) => (
                            <button
                                key={person.id}
                                type="button"
                                title={person.name}
                                aria-label={person.name}
                                aria-pressed={assigneeId === person.id}
                                onClick={() =>
                                    setAssigneeId(
                                        assigneeId === person.id
                                            ? ""
                                            : person.id,
                                    )
                                }
                                className={cn(
                                    "-ml-1 rounded-full opacity-60 ring-2 ring-background first:ml-0 hover:opacity-100",
                                    assigneeId === person.id &&
                                        "opacity-100 ring-primary",
                                )}
                            >
                                <UserAvatar
                                    name={person.name}
                                    color={person.color}
                                />
                            </button>
                        ))}
                    </div>
                    <div className="relative flex items-center">
                        <select
                            value={priority}
                            onChange={(event) =>
                                setPriority(event.target.value)
                            }
                            aria-label="Filter by priority"
                            className="h-7.5 min-w-35 cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-2.25 text-[12.5px] shadow-xs outline-none focus:border-primary"
                        >
                            <option value="">All Priorities</option>
                            {priorities.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
                    </div>
                    <button
                        type="button"
                        aria-pressed={mine}
                        onClick={() => setMine(!mine)}
                        className={cn(
                            "inline-flex h-7.5 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium whitespace-nowrap text-foreground-secondary shadow-xs hover:bg-muted hover:text-foreground",
                            mine &&
                                "border-primary bg-primary-soft text-primary-text hover:bg-primary-soft",
                        )}
                    >
                        <UserIcon className="size-3.5" />
                        My Tasks
                    </button>
                    {hasFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="h-7.5 text-xs"
                        >
                            <XIcon />
                            Clear
                        </Button>
                    )}
                    <span className="grow" />
                    <span className="text-xs text-muted-foreground">
                        Drag Cards Between Columns
                    </span>
                </div>
            </div>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <BoardColumns
                    statuses={board.statuses}
                    tasks={visibleTasks}
                    taskPrefix={taskPrefix}
                    orgSlug={orgSlug}
                    projectId={board.project.id}
                    canCreate={canCreate}
                    onOpenTask={openTask}
                />
                <DragOverlay>
                    {activeTask && (
                        <div className="rotate-1 cursor-grabbing shadow-lg">
                            <TaskCard
                                task={activeTask}
                                taskPrefix={taskPrefix}
                            />
                        </div>
                    )}
                </DragOverlay>
            </DndContext>
        </>
    );
}
