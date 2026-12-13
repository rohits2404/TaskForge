"use client";

import { PlusIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { GatedButton } from "@/components/gated-button";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject, type CreateProjectState } from "@/lib/actions/projects";

type NewProjectDialogProps = {
    orgSlug: string;
    allowed: boolean;
    defaultOpen: boolean;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
    label?: string;
};

export function NewProjectDialog({
    orgSlug,
    allowed,
    defaultOpen,
    organizationName,
    roleLabel,
    owner,
    label = "New Project",
}: NewProjectDialogProps) {
    const [open, setOpen] = useState(allowed && defaultOpen);
    const [state, formAction, pending] = useActionState(
        async (previousState: CreateProjectState, formData: FormData) => {
            const result = await createProject(
                orgSlug,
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
            >
                {label}
            </GatedButton>
        );
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="h-9 px-3.5 hover:bg-primary-hover">
                    <PlusIcon />
                    {label}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <form action={formAction} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>New Project</DialogTitle>
                        <DialogDescription>
                            Gets A Board With Backlog, In Progress, Review And
                            Done.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="project-name">Project name</Label>
                        <Input
                            id="project-name"
                            name="name"
                            placeholder="e.g. Brightline Client Portal"
                            aria-invalid={state.errors?.name ? true : undefined}
                        />
                        {state.errors?.name && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.name[0]}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="project-client">Client</Label>
                        <Input
                            id="project-client"
                            name="client"
                            placeholder="Internal"
                        />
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
                            {pending ? "Creating…" : "Create Project"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
