"use client";

import { LockIcon, Trash2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { removeMember } from "@/lib/actions/team";

const dangerOutline =
    "h-[30px] gap-[5px] px-[11px] text-xs border-destructive-border text-destructive-text hover:bg-destructive-soft hover:text-destructive-text [&_svg:not([class*=size-])]:size-3.5";

export type RemoveLock = "none" | "manager" | "owner" | "protected";

type RemoveMemberButtonProps = {
    orgSlug: string;
    memberId: string;
    memberName: string;
    lock: RemoveLock;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
};

export function RemoveMemberButton({
    orgSlug,
    memberId,
    memberName,
    lock,
    organizationName,
    roleLabel,
    owner,
}: RemoveMemberButtonProps) {
    const [open, setOpen] = useState(false);
    const [pending, startTransition] = useTransition();

    if (lock === "protected") {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant="outline"
                        size="sm"
                        aria-disabled="true"
                        className={`${dangerOutline} cursor-not-allowed opacity-50`}
                    >
                        <LockIcon />
                        Remove
                    </Button>
                </TooltipTrigger>
                <TooltipContent>Owners Can&apos;t Be Removed</TooltipContent>
            </Tooltip>
        );
    }

    if (lock !== "none") {
        return (
            <GatedButton
                allowed={false}
                requires={lock}
                icon={<LockIcon />}
                organizationName={organizationName}
                roleLabel={roleLabel}
                owner={owner}
                variant="outline"
                size="sm"
                className={dangerOutline}
            >
                Remove
            </GatedButton>
        );
    }

    function handleRemove() {
        startTransition(async () => {
            const result = await removeMember(orgSlug, memberId);
            if (!result.ok) {
                toast.error(`Couldn't Remove ${memberName}. Try Again.`);
                return;
            }
            setOpen(false);
            toast(`Removed ${memberName}`);
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className={dangerOutline}>
                    <Trash2Icon />
                    Remove
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <DialogHeader>
                    <DialogTitle className="text-destructive-text">
                        Remove {memberName}?
                    </DialogTitle>
                    <DialogDescription>
                        They Lose Access To {organizationName} Right Away. Their
                        Tasks, Comments And History Stay, And You Can Invite
                        Them Again Later.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={pending}
                        onClick={handleRemove}
                        className="bg-destructive text-white hover:bg-destructive-text"
                    >
                        <Trash2Icon />
                        Remove Member
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
