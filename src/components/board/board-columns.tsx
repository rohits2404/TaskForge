"use client";

import { useDroppable } from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AddTaskForm } from "./add-task-form";
import { SortableTaskCard } from "./sortable-task-card";
import type { BoardTask } from "@/lib/board";
import type { BoardStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

type BoardColumnProps = {
    status: BoardStatus;
    tasks: BoardTask[];
    taskPrefix: string | null;
    orgSlug: string;
    projectId: string;
    canCreate: boolean;
    onOpenTask: (task: BoardTask) => void;
};

function BoardColumn({
    status,
    tasks,
    taskPrefix,
    orgSlug,
    projectId,
    canCreate,
    onOpenTask,
}: BoardColumnProps) {
    const { setNodeRef, isOver } = useDroppable({ id: `column:${status.key}` });

    return (
        <section
            ref={setNodeRef}
            aria-label={status.name}
            className={cn(
                "flex max-h-full w-72.5 shrink-0 flex-col rounded-lg border border-border bg-subtle",
                isOver && "border-primary bg-primary-soft",
            )}
        >
            <div className="flex items-center gap-2 px-3 py-2.5 text-xs font-semibold">
                <span
                    className="size-2.25 rounded-full"
                    style={{ backgroundColor: status.color }}
                />
                <span className="grow">{status.name}</span>
                <span className="font-medium text-muted-foreground tabular-nums">
                    {tasks.length}
                </span>
            </div>
            <div className="flex min-h-16 flex-col gap-2 overflow-y-auto px-2 pb-2">
                <SortableContext
                    items={tasks.map((task) => task.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {tasks.map((task) => (
                        <SortableTaskCard
                            key={task.id}
                            task={task}
                            taskPrefix={taskPrefix}
                            onOpen={() => onOpenTask(task)}
                        />
                    ))}
                </SortableContext>
                {tasks.length === 0 && (
                    <div className="rounded-md border border-dashed border-input px-2 py-4.5 text-center text-xs text-muted-foreground">
                        No Tasks · Drop Here
                    </div>
                )}
                {canCreate && (
                    <AddTaskForm
                        orgSlug={orgSlug}
                        projectId={projectId}
                        statusKey={status.key}
                    />
                )}
            </div>
        </section>
    );
}

type BoardColumnsProps = {
    statuses: BoardStatus[];
    tasks: BoardTask[];
    taskPrefix: string | null;
    orgSlug: string;
    projectId: string;
    canCreate: boolean;
    onOpenTask: (task: BoardTask) => void;
};

export function BoardColumns({
    statuses,
    tasks,
    taskPrefix,
    orgSlug,
    projectId,
    canCreate,
    onOpenTask,
}: BoardColumnsProps) {
    return (
        <div className="flex min-h-0 flex-1 items-start gap-3 overflow-x-auto px-6 py-4">
            {statuses.map((status) => (
                <BoardColumn
                    key={status.key}
                    status={status}
                    tasks={tasks.filter(
                        (task) => task.statusKey === status.key,
                    )}
                    taskPrefix={taskPrefix}
                    orgSlug={orgSlug}
                    projectId={projectId}
                    canCreate={canCreate}
                    onOpenTask={onOpenTask}
                />
            ))}
        </div>
    );
}
