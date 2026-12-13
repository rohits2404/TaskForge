"use client";

import { cancelSubscription } from "@/lib/actions/billing";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { cancelReasons } from "@/lib/validations/billing";
import { TriangleAlertIcon } from "lucide-react";

const dangerOutline =
    "min-w-[156px] border-destructive-border text-destructive-text hover:bg-destructive-soft hover:text-destructive-text";

type CancelSubscriptionProps = {
    orgSlug: string;
    organizationName: string;
    seats: number;
    endsOn: string;
    canceled: boolean;
};

export function CancelSubscription({
    orgSlug,
    organizationName,
    seats,
    endsOn,
    canceled,
}: CancelSubscriptionProps) {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(1);
    const [reason, setReason] = useState("too_expensive");
    const [pending, startTransition] = useTransition();

    function handleOpenChange(nextOpen: boolean) {
        setOpen(nextOpen);
        setStep(1);
    }

    function handleCancel() {
        startTransition(async () => {
            const result = await cancelSubscription(orgSlug, reason);
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            setOpen(false);
            toast(result.message);
        });
    }

    return (
        <section className="rounded-lg border border-destructive-border">
            <div className="flex items-center gap-4 px-4 py-3.5">
                <div className="grow">
                    <div className="font-semibold">Cancel Subscription</div>
                    <div className="text-[13px] text-muted-foreground">
                        Keep Pro Until The End Of The Period, Then Drop To Free.
                        You Can Resume Any Time Before {endsOn}.
                    </div>
                </div>
                <Dialog open={open} onOpenChange={handleOpenChange}>
                    <DialogTrigger asChild>
                        <Button
                            variant="outline"
                            disabled={canceled}
                            className={dangerOutline}
                        >
                            Cancel Plan
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-120">
                        <DialogHeader>
                            <DialogTitle>
                                {step === 1
                                    ? "Cancel Your Pro Plan?"
                                    : "Here's What Changes"}
                            </DialogTitle>
                            <DialogDescription>
                                Step {step} of 2
                            </DialogDescription>
                        </DialogHeader>
                        {step === 1 ? (
                            <fieldset className="flex flex-col gap-2">
                                <legend className="mb-3 text-[13px] text-muted-foreground">
                                    Why Are You Cancelling? This Goes To Stripe
                                    As Cancellation Feedback.
                                </legend>
                                {cancelReasons.map((item) => (
                                    <label
                                        key={item.value}
                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 shadow-xs hover:border-input has-checked:border-primary has-checked:bg-primary-soft has-checked:ring-1 has-checked:ring-primary"
                                    >
                                        <input
                                            type="radio"
                                            name="reason"
                                            value={item.value}
                                            checked={reason === item.value}
                                            onChange={() =>
                                                setReason(item.value)
                                            }
                                            className="size-4 shrink-0 appearance-none rounded-full border border-input bg-card checked:border-primary checked:bg-primary checked:shadow-[inset_0_0_0_3px_var(--color-card)]"
                                        />
                                        {item.label}
                                    </label>
                                ))}
                            </fieldset>
                        ) : (
                            <div className="flex flex-col gap-3.5">
                                <div className="flex items-center gap-2.5 rounded-lg border border-destructive-border bg-destructive-soft py-2.5 pr-3 pl-3.5 text-[13px] text-destructive-text">
                                    <TriangleAlertIcon className="size-4 shrink-0" />
                                    <b>
                                        On {endsOn} {organizationName} Moves To
                                        Free.
                                    </b>
                                </div>
                                <ul className="flex list-disc flex-col gap-1.5 pl-4.5 text-[13px] text-foreground-secondary">
                                    <li>
                                        Seats Drop From {seats} To 3. Everyone
                                        Stays, But Nobody New Can Join While
                                        You&apos;re Over The Limit.
                                    </li>
                                    <li>
                                        Nothing Is Deleted: Projects, Tasks And
                                        History Stay.
                                    </li>
                                    <li>
                                        No Refund For The Current Period; You
                                        Keep Pro Until Then.
                                    </li>
                                </ul>
                            </div>
                        )}
                        <DialogFooter>
                            {step === 2 && (
                                <Button
                                    variant="outline"
                                    className="sm:mr-auto"
                                    onClick={() => setStep(1)}
                                >
                                    Back
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Keep Pro
                            </Button>
                            {step === 1 ? (
                                <Button
                                    variant="outline"
                                    className={dangerOutline}
                                    onClick={() => setStep(2)}
                                >
                                    Continue
                                </Button>
                            ) : (
                                <Button
                                    disabled={pending}
                                    onClick={handleCancel}
                                    className="bg-destructive text-white hover:bg-destructive-text"
                                >
                                    Cancel At Period End
                                </Button>
                            )}
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
}
