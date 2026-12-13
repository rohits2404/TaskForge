import { MessageSquareIcon } from "lucide-react";
import { DueDate } from "../due-date";
import { PriorityBadge } from "../priority-badge";
import { UserAvatar } from "../user-avatar";
import type { BoardTask } from "@/lib/board";
import { formatTaskKey } from "@/lib/status";

type TaskCardProps = {
    task: BoardTask;
    taskPrefix: string | null;
};

export function TaskCard({ task, taskPrefix }: TaskCardProps) {
    const comments = task._count.activities;

    return (
        <article className="flex flex-col gap-2 rounded-md border border-border bg-card px-2.5 pt-2.5 pb-2.25 shadow-xs transition-shadow hover:border-input hover:shadow-md">
            <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-muted-foreground">
                    {formatTaskKey(taskPrefix, task.number)}
                </span>
                <span className="grow" />
                {task.assignee && (
                    <UserAvatar
                        name={task.assignee.name}
                        color={task.assignee.color}
                        size="xs"
                    />
                )}
            </div>
            <p className="leading-[1.4] font-medium">{task.title}</p>
            <div className="flex flex-wrap items-center gap-1.5">
                <PriorityBadge priority={task.priority} />
                {task.labels.map((label) => (
                    <span
                        key={label}
                        className="inline-flex h-5 items-center rounded-sm bg-muted px-1.5 text-[11px] text-foreground-secondary"
                    >
                        {label}
                    </span>
                ))}
                <span className="grow" />
                {comments > 0 && (
                    <span className="inline-flex items-center gap-0.75 text-[11px] text-muted-foreground">
                        <MessageSquareIcon className="size-3" />
                        {comments}
                    </span>
                )}
                {task.dueDate && (
                    <DueDate
                        date={task.dueDate}
                        done={task.completedAt !== null}
                    />
                )}
            </div>
        </article>
    );
}
