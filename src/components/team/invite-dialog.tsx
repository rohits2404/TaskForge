"use client";

import { CreditCardIcon, MailIcon, TriangleAlertIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { toast } from "sonner";
import { GatedButton } from "@/components/gated-button";
import { RoleBadge } from "@/components/role-badge";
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { inviteMember, type InviteState } from "@/lib/actions/team";

export type SeatNotice = {
    tone: "info" | "warning";
    title: string;
    text: string;
    button: string;
};

type InviteDialogProps = {
    orgSlug: string;
    allowed: boolean;
    canInviteManagers: boolean;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
    seatNotice: SeatNotice | null;
};

export function InviteDialog({
    orgSlug,
    allowed,
    canInviteManagers,
    organizationName,
    roleLabel,
    owner,
    seatNotice,
}: InviteDialogProps) {
    const [open, setOpen] = useState(false);
    const [state, formAction, pending] = useActionState(
        async (previousState: InviteState, formData: FormData) => {
            const result = await inviteMember(orgSlug, previousState, formData);
            if (result.sentTo) {
                setOpen(false);
                toast(`Invite Sent To ${result.sentTo}`);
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
                icon={<MailIcon />}
                organizationName={organizationName}
                roleLabel={roleLabel}
                owner={owner}
                className="h-9 px-3.5"
            >
                Invite Member
            </GatedButton>
        );
    }

    const roles = [
        {
            value: "member",
            description: "Works On Assigned Tasks, Comments",
            disabled: false,
        },
        {
            value: "manager",
            description: "Manages Projects, Tasks And Invites",
            disabled: !canInviteManagers,
        },
    ];

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="h-9 px-3.5 hover:bg-primary-hover">
                    <MailIcon />
                    Invite Member
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-120">
                <form action={formAction} className="flex flex-col gap-4">
                    <DialogHeader>
                        <DialogTitle>Invite To {organizationName}</DialogTitle>
                        <DialogDescription>
                            They&apos;ll Get An Email With A Link That Expires
                            In 7 Days.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="invite-email">Email</Label>
                        <Input
                            id="invite-email"
                            name="email"
                            type="email"
                            placeholder="name@company.com"
                            defaultValue={state.values?.email}
                            aria-invalid={
                                state.errors?.email ? true : undefined
                            }
                        />
                        {state.errors?.email && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.email[0]}
                            </p>
                        )}
                    </div>
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1.5 text-xs font-medium text-foreground-secondary">
                            Role
                        </legend>
                        {roles.map((role) => {
                            const option = (
                                <label
                                    key={role.value}
                                    className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 shadow-xs hover:border-input has-checked:border-primary has-checked:bg-primary-soft has-checked:ring-1 has-checked:ring-primary has-disabled:cursor-not-allowed has-disabled:opacity-50"
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value={role.value}
                                        defaultChecked={
                                            role.value ===
                                            (state.values?.role ?? "member")
                                        }
                                        disabled={role.disabled}
                                        className="size-4 shrink-0 appearance-none rounded-full border border-input bg-card checked:border-primary checked:bg-primary checked:shadow-[inset_0_0_0_3px_var(--color-card)]"
                                    />
                                    <RoleBadge role={role.value} />
                                    <span className="grow text-xs text-muted-foreground">
                                        {role.description}
                                    </span>
                                </label>
                            );
                            if (!role.disabled) {
                                return option;
                            }
                            return (
                                <Tooltip key={role.value}>
                                    <TooltipTrigger asChild>
                                        {option}
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        Only Owners Can Invite Managers
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                        {state.errors?.role && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.role[0]}
                            </p>
                        )}
                    </fieldset>
                    {seatNotice && (
                        <div
                            className={cn(
                                "flex items-center gap-2.5 rounded-lg border py-2.5 pr-3 pl-3.5 text-[12.5px] leading-normal",
                                seatNotice.tone === "info"
                                    ? "border-transparent bg-primary-soft text-primary-text"
                                    : "border-warning-border bg-warning-soft text-warning-text",
                            )}
                        >
                            {seatNotice.tone === "info" ? (
                                <CreditCardIcon className="size-4 shrink-0" />
                            ) : (
                                <TriangleAlertIcon className="size-4 shrink-0" />
                            )}
                            <div>
                                <b>{seatNotice.title}</b> {seatNotice.text}
                            </div>
                        </div>
                    )}
                    {state.message && (
                        <p
                            role="alert"
                            className="text-[13px] text-destructive-text"
                        >
                            {state.message}
                        </p>
                    )}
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
                            <MailIcon />
                            {pending
                                ? "Sending…"
                                : (seatNotice?.button ?? "Send Invite")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
