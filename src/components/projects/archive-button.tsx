"use client";

import { ArchiveIcon, ArchiveRestoreIcon } from "lucide-react";
import { useState, useTransition } from "react";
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { archiveProject, restoreProject } from "@/lib/actions/projects";

type ArchiveButtonProps = {
    orgSlug: string;
    projectId: string;
    projectName: string;
    archived: boolean;
};

export function ArchiveButton({
    orgSlug,
    projectId,
    projectName,
    archived,
}: ArchiveButtonProps) {
    const [open, setOpen] = useState(false);
    const [pending, startTransition] = useTransition();

    if (archived) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Restore project"
                        disabled={pending}
                        onClick={() =>
                            startTransition(() =>
                                restoreProject(orgSlug, projectId),
                            )
                        }
                    >
                        <ArchiveRestoreIcon />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>Restore Project</TooltipContent>
            </Tooltip>
        );
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <DialogTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Archive project"
                        >
                            <ArchiveIcon />
                        </Button>
                    </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Archive Project</TooltipContent>
            </Tooltip>
            <DialogContent className="sm:max-w-120">
                <DialogHeader>
                    <DialogTitle>Archive {projectName}?</DialogTitle>
                    <DialogDescription>
                        The Board Becomes Read-Only And Leaves The Sidebar.
                        Tasks, Comments And History Are Kept, And You Can
                        Restore It Any Time From Projects › Archived.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={pending}
                        className="hover:bg-primary-hover"
                        onClick={() =>
                            startTransition(async () => {
                                await archiveProject(orgSlug, projectId);
                                setOpen(false);
                            })
                        }
                    >
                        <ArchiveIcon />
                        Archive Project
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
