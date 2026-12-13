import { Task } from "@/generated/prisma/client";
import { Panel } from "./panel";
import { Button } from "../ui/button";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { formatTaskKey } from "@/lib/status";
import { CompleteTaskCheckbox } from "./complete-task-checkbox";
import { PriorityBadge } from "../priority-badge";
import { DueDate } from "../due-date";

type MyTasksProps = {
    orgSlug: string;
    taskPrefix: string | null;
    tasks: Task[];
};

export function MyTasks({ orgSlug, taskPrefix, tasks }: MyTasksProps) {
    return (
        <Panel
            title={
                <>
                    My Tasks{" "}
                    <span className="font-medium text-muted-foreground">
                        {tasks.length}
                    </span>
                </>
            }
            action={
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-7.5 text-xs"
                >
                    <Link href={`/${orgSlug}/board?mine=1`}>
                        Open On Board
                        <ArrowRightIcon />
                    </Link>
                </Button>
            }
        >
            {tasks.map((task) => {
                const key = formatTaskKey(taskPrefix, task.number);
                return (
                    <div
                        key={task.id}
                        className="flex min-h-13 items-center gap-2.5 border-b border-border px-4 py-2.5 last:border-b-0"
                    >
                        <CompleteTaskCheckbox
                            orgSlug={orgSlug}
                            taskId={task.id}
                            title={task.title}
                        />
                        <span className="w-13 shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">
                            {key}
                        </span>
                        <Link
                            href={`/${orgSlug}/board?task=${key}`}
                            className="min-w-0 grow truncate font-medium hover:text-primary"
                        >
                            {task.title}
                        </Link>
                        <span className="max-[820px]:hidden">
                            <PriorityBadge priority={task.priority} />
                        </span>
                        {task.dueDate && (
                            <DueDate
                                date={task.dueDate}
                                className="w-16 justify-end"
                            />
                        )}
                    </div>
                );
            })}
            {tasks.length === 0 && (
                <p className="px-4 py-9 text-center text-muted-foreground">
                    Nothing Assigned To You. When A Manager Assigns You A Task
                    It Shows Up Here With Its Due Date.
                </p>
            )}
        </Panel>
    );
}
