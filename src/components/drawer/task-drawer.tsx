"use client";

import { BoardStatus } from "@/lib/status";
import { TaskDetail, TaskHistoryItem } from "@/lib/tasks";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sheet, SheetClose, SheetContent } from "../ui/sheet";
import { ChevronRightIcon, XIcon } from "lucide-react";
import { DeleteTaskButton } from "./delete-task-button";
import { Button } from "../ui/button";
import { TaskFields } from "./task-fields";
import { TaskDescription } from "./task-description";
import { TaskComments } from "./task-comments";
import { TaskHistory } from "./task-history";

type TaskDrawerProps = {
    task: TaskDetail | null;
    taskKey: string;
    orgSlug: string;
    statuses: BoardStatus[];
    members: { id: string; name: string; color: string | null }[];
    canEdit: boolean;
    canDelete: boolean;
    history: TaskHistoryItem[];
    ownerName: string;
};

export function TaskDrawer({
    task,
    taskKey,
    orgSlug,
    statuses,
    members,
    canEdit,
    canDelete,
    history,
    ownerName,
}: TaskDrawerProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    function close() {
        const params = new URLSearchParams(searchParams);
        params.delete("task");
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }

    return (
        <Sheet open={task !== null} onOpenChange={(open) => !open && close()}>
            <SheetContent
                side="right"
                showCloseButton={false}
                onOpenAutoFocus={(event) => event.preventDefault()}
                aria-describedby={undefined}
                className="gap-0 p-0 text-[13px] data-[side=right]:w-full data-[side=right]:sm:max-w-135"
            >
                {task && (
                    <>
                        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border pr-3 pl-5">
                            <span
                                className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-bold text-white"
                                style={{ backgroundColor: task.project.color }}
                            >
                                {task.project.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                                {task.project.name}
                            </span>
                            <ChevronRightIcon className="size-3 text-muted-foreground" />
                            <span className="font-mono text-xs">{taskKey}</span>
                            <span className="grow" />
                            {canDelete && (
                                <DeleteTaskButton
                                    orgSlug={orgSlug}
                                    taskId={task.id}
                                    taskKey={taskKey}
                                    title={task.title}
                                />
                            )}
                            <SheetClose asChild>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label="Close"
                                >
                                    <XIcon />
                                </Button>
                            </SheetClose>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 pt-4.5 pb-7">
                            <TaskFields
                                orgSlug={orgSlug}
                                task={task}
                                statuses={statuses}
                                members={members}
                                canEdit={canEdit}
                            />
                            <h3 className="mt-5.5 mb-2.5 font-semibold">
                                Description
                            </h3>
                            <TaskDescription
                                orgSlug={orgSlug}
                                taskId={task.id}
                                description={task.description}
                                canEdit={canEdit}
                            />
                            <TaskComments
                                orgSlug={orgSlug}
                                task={task}
                                members={members}
                            />
                            <TaskHistory
                                task={task}
                                history={history}
                                ownerName={ownerName}
                            />
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
