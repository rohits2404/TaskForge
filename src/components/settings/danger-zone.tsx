"use client";

import { ChevronDownIcon, UserIcon } from "lucide-react";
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
import { leaveOrganization, transferOwnership } from "@/lib/actions/settings";

const dangerOutline =
    "min-w-[156px] border-destructive-border text-destructive-text hover:bg-destructive-soft hover:text-destructive-text";

type DangerZoneProps = {
    orgSlug: string;
    organizationName: string;
    isOwner: boolean;
    members: { id: string; name: string }[];
    roleLabel: string;
    owner: { name: string; email: string } | null;
    children?: React.ReactNode;
};

export function DangerZone({
    orgSlug,
    organizationName,
    isOwner,
    members,
    roleLabel,
    owner,
    children,
}: DangerZoneProps) {
    return (
        <div>
            <h2 className="mb-2 text-[13px] font-semibold text-destructive-text">
                Danger Zone
            </h2>
            <section className="rounded-lg border border-destructive-border">
                <DangerRow
                    title="Transfer Ownership"
                    description="Make Another Member The Owner. You'll Become A Manager."
                >
                    {isOwner ? (
                        <TransferDialog
                            orgSlug={orgSlug}
                            organizationName={organizationName}
                            members={members}
                        />
                    ) : (
                        <GatedButton
                            allowed={false}
                            requires="owner"
                            icon={null}
                            organizationName={organizationName}
                            roleLabel={roleLabel}
                            owner={owner}
                            variant="outline"
                            className="min-w-39"
                        >
                            Transfer
                        </GatedButton>
                    )}
                </DangerRow>
                <DangerRow
                    title="Leave Organization"
                    description={
                        isOwner
                            ? "Owners Must Transfer Ownership Before Leaving."
                            : `You'll Lose Access To ${organizationName} Right Away.`
                    }
                >
                    {isOwner ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span tabIndex={0}>
                                    <Button
                                        variant="outline"
                                        disabled
                                        className={dangerOutline}
                                    >
                                        Leave
                                    </Button>
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                Owners Must Transfer Ownership First
                            </TooltipContent>
                        </Tooltip>
                    ) : (
                        <LeaveDialog
                            orgSlug={orgSlug}
                            organizationName={organizationName}
                        />
                    )}
                </DangerRow>
                {children}
            </section>
        </div>
    );
}

type DangerRowProps = {
    title: string;
    description: string;
    children: React.ReactNode;
};

export function DangerRow({ title, description, children }: DangerRowProps) {
    return (
        <div className="flex flex-wrap items-center gap-4 border-b border-border px-4 py-3.5 last:border-b-0">
            <div className="min-w-0 flex-1 basis-60">
                <div className="font-semibold">{title}</div>
                <div className="text-[12.5px] text-muted-foreground">
                    {description}
                </div>
            </div>
            {children}
        </div>
    );
}

type TransferDialogProps = {
    orgSlug: string;
    organizationName: string;
    members: { id: string; name: string }[];
};

function TransferDialog({
    orgSlug,
    organizationName,
    members,
}: TransferDialogProps) {
    const [open, setOpen] = useState(false);
    const [memberId, setMemberId] = useState(members[0]?.id ?? "");
    const [pending, startTransition] = useTransition();

    function transfer() {
        startTransition(async () => {
            const result = await transferOwnership(orgSlug, memberId);
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            setOpen(false);
            const name = members.find((member) => member.id === memberId)?.name;
            toast(`${name} Is Now The Owner Of ${organizationName}`);
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    disabled={members.length === 0}
                    className="min-w-39"
                >
                    <UserIcon />
                    Transfer
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <DialogHeader>
                    <DialogTitle>
                        Transfer Ownership Of {organizationName}
                    </DialogTitle>
                    <DialogDescription>
                        The New Owner Controls Billing, Roles And Deleting The
                        Organization. You&apos;ll Become A Manager.
                    </DialogDescription>
                </DialogHeader>
                <div className="relative flex items-center">
                    <select
                        value={memberId}
                        onChange={(event) => setMemberId(event.target.value)}
                        aria-label="New Owner"
                        className="h-9 w-full cursor-pointer appearance-none rounded-md border border-border bg-card pr-8 pl-3 text-sm shadow-xs outline-none focus:border-primary"
                    >
                        {members.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={pending || memberId === ""}
                        onClick={transfer}
                        className="hover:bg-primary-hover"
                    >
                        {pending ? "Transferring…" : "Transfer Ownership"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

type LeaveDialogProps = {
    orgSlug: string;
    organizationName: string;
};

function LeaveDialog({ orgSlug, organizationName }: LeaveDialogProps) {
    const [open, setOpen] = useState(false);
    const [pending, startTransition] = useTransition();

    function leave() {
        startTransition(async () => {
            const result = await leaveOrganization(orgSlug);
            if (result && !result.ok) {
                toast.error(result.message);
            }
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className={dangerOutline}>
                    Leave
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <DialogHeader>
                    <DialogTitle className="text-destructive-text">
                        Leave {organizationName}?
                    </DialogTitle>
                    <DialogDescription>
                        You&apos;ll Lose Access Right Away. To Come Back,
                        Someone Has To Invite You Again.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={pending}
                        onClick={leave}
                        className="bg-destructive text-white hover:bg-destructive-text"
                    >
                        {pending ? "Leaving…" : "Leave Organization"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
