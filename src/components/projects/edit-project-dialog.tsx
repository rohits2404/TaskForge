"use client";

import { PencilIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { updateProject, type UpdateProjectState } from "@/lib/actions/projects";

const statusOptions = [
    { value: "ACTIVE", label: "Active" },
    { value: "AT_RISK", label: "At Risk" },
    { value: "PAUSED", label: "Paused" },
    { value: "COMPLETED", label: "Completed" },
];

const fieldClasses =
    "h-9 w-full rounded-md border border-border bg-card px-3 text-sm shadow-xs outline-none focus:border-primary focus:ring-3 focus:ring-ring/30";

function toInputDate(date: Date | null) {
    if (!date) {
        return "";
    }
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

type EditProjectDialogProps = {
    orgSlug: string;
    project: { id: string; name: string; status: string; dueDate: Date | null };
};

export function EditProjectDialog({
    orgSlug,
    project,
}: EditProjectDialogProps) {
    const [open, setOpen] = useState(false);
    const [state, formAction, pending] = useActionState(
        async (previousState: UpdateProjectState, formData: FormData) => {
            const result = await updateProject(
                orgSlug,
                project.id,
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

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <DialogTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${project.name}`}
                        >
                            <PencilIcon />
                        </Button>
                    </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Edit Project</TooltipContent>
            </Tooltip>
            <DialogContent className="sm:max-w-105">
                <form action={formAction} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>Edit Project</DialogTitle>
                        <DialogDescription>
                            Where {project.name} Stands And When it&apos;s Due.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="project-status">Status</Label>
                        <select
                            id="project-status"
                            name="status"
                            defaultValue={project.status}
                            className={fieldClasses}
                        >
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="project-due">Due Date</Label>
                        <input
                            id="project-due"
                            type="date"
                            name="dueDate"
                            defaultValue={toInputDate(project.dueDate)}
                            aria-invalid={
                                state.errors?.dueDate ? true : undefined
                            }
                            className={fieldClasses}
                        />
                        {state.errors?.dueDate && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.dueDate[0]}
                            </p>
                        )}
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
                            {pending ? "Saving…" : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
