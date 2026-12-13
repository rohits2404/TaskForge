"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TaskCard } from "./task-card";
import type { BoardTask } from "@/lib/board";
import { cn } from "@/lib/utils";

type SortableTaskCardProps = {
    task: BoardTask;
    taskPrefix: string | null;
    onOpen: () => void;
};

export function SortableTaskCard({
    task,
    taskPrefix,
    onOpen,
}: SortableTaskCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={cn("cursor-grab touch-none", isDragging && "opacity-40")}
            onClick={onOpen}
            {...attributes}
            {...listeners}
        >
            <TaskCard task={task} taskPrefix={taskPrefix} />
        </div>
    );
}
