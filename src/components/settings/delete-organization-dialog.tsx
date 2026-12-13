"use client";

import { Trash2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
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
import { deleteOrganization } from "@/lib/actions/settings";

type DeleteOrganizationDialogProps = {
    orgSlug: string;
    organizationName: string;
    summary: string;
};

export function DeleteOrganizationDialog({
    orgSlug,
    organizationName,
    summary,
}: DeleteOrganizationDialogProps) {
    const [open, setOpen] = useState(false);
    const [confirmation, setConfirmation] = useState("");
    const [pending, startTransition] = useTransition();

    function remove() {
        startTransition(async () => {
            const result = await deleteOrganization(orgSlug, confirmation);
            if (result && !result.ok) {
                toast.error(result.message);
            }
        });
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                setConfirmation("");
            }}
        >
            <DialogTrigger asChild>
                <Button className="min-w-39 bg-destructive text-white hover:bg-destructive-text">
                    <Trash2Icon />
                    Delete Organization
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <DialogHeader>
                    <DialogTitle className="text-destructive-text">
                        Delete {organizationName}?
                    </DialogTitle>
                    <DialogDescription>{summary}</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-1.5">
                    <Label
                        htmlFor="delete-confirmation"
                        className="text-xs text-foreground-secondary"
                    >
                        Type{" "}
                        <span className="font-mono text-foreground">
                            {orgSlug}
                        </span>{" "}
                        To Confirm
                    </Label>
                    <Input
                        id="delete-confirmation"
                        value={confirmation}
                        onChange={(event) =>
                            setConfirmation(event.target.value)
                        }
                        placeholder={orgSlug}
                        autoComplete="off"
                        className="h-9"
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={confirmation !== orgSlug || pending}
                        onClick={remove}
                        className="bg-destructive text-white hover:bg-destructive-text"
                    >
                        {pending ? "Deleting…" : "Delete Organization"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
