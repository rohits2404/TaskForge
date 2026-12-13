"use client";

import { ChevronDownIcon, PlusIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { GatedButton } from "../gated-button";
import { Button } from "../ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import type { BoardStatus } from "@/lib/status";
import { createTask, CreateTaskState } from "@/lib/actions/board";

type NewTaskButtonProps = {
    orgSlug: string;
    projectId: string;
    statuses: BoardStatus[];
    allowed: boolean;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
};

export function NewTaskButton({
    orgSlug,
    projectId,
    statuses,
    allowed,
    organizationName,
    roleLabel,
    owner,
}: NewTaskButtonProps) {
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

    if (!allowed) {
        return (
            <GatedButton
                allowed={false}
                requires="manager"
                icon={<PlusIcon />}
                organizationName={organizationName}
                roleLabel={roleLabel}
                owner={owner}
                className="h-9 px-3.5"
            >
                New Task
            </GatedButton>
        );
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="h-9 px-3.5 hover:bg-primary-hover">
                    <PlusIcon />
                    New Task
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <form action={formAction} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>New Task</DialogTitle>
                        <DialogDescription>
                            It Gets The Next Task Number And Lands At The Bottom
                            Of Its Column.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="task-title">Title</Label>
                        <Input
                            id="task-title"
                            name="title"
                            placeholder="e.g. Add Booking Confirmation Email"
                        />
                        {state.errors?.title && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.title[0]}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="task-status">Column</Label>
                        <div className="relative flex items-center">
                            <select
                                id="task-status"
                                name="statusKey"
                                className="h-9 w-full appearance-none rounded-md border border-input bg-card pr-8 pl-2.5 text-sm shadow-xs"
                            >
                                {statuses.map((status) => (
                                    <option key={status.key} value={status.key}>
                                        {status.name}
                                    </option>
                                ))}
                            </select>
                            <ChevronDownIcon className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={pending}
                            className="hover:bg-primary-hover"
                        >
                            {pending ? "Creating…" : "Create Task"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
