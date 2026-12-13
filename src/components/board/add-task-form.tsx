"use client";

import { PlusIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { createTask, CreateTaskState } from "@/lib/actions/board";

type AddTaskFormProps = {
    orgSlug: string;
    projectId: string;
    statusKey: string;
};

export function AddTaskForm({
    orgSlug,
    projectId,
    statusKey,
}: AddTaskFormProps) {
    const [open, setOpen] = useState(false);
    const [state, formAction, pending] = useActionState(
        async (previousState: CreateTaskState, formData: FormData) => {
            const result = await createTask(
                orgSlug,
                projectId,
                previousState,
                formData,
            );
            if (result.success) {
                setOpen(false);
            }
            return result;
        },
        {},
    );

    if (!open) {
        return (
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(true)}
                className="w-full justify-start text-xs text-muted-foreground"
            >
                <PlusIcon />
                Add Task
            </Button>
        );
    }

    return (
        <form action={formAction} className="flex flex-col gap-1.5">
            <input type="hidden" name="statusKey" value={statusKey} />
            <input
                name="title"
                autoFocus
                disabled={pending}
                placeholder="Task Title, Then Enter"
                aria-label="New task title"
                onKeyDown={(event) => {
                    if (event.key === "Escape") setOpen(false);
                }}
                className="h-9 rounded-md border border-primary bg-card px-2.5 text-[13px] shadow-xs outline-none focus:ring-3 focus:ring-ring/30"
            />
            {state.errors?.title && (
                <p className="text-xs text-destructive-text">
                    {state.errors.title[0]}
                </p>
            )}
        </form>
    );
}
