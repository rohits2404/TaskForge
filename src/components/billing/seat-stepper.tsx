"use client";

import { previewSeatChange, updateSeats } from "@/lib/actions/billing";
import { formatUsd } from "@/lib/format";
import { MinusIcon, PlusIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";

type SeatStepperProps = {
    orgSlug: string;
    seats: number;
    seatPrice: number;
    minimum: number;
    initialDraft: number;
    initialCharge: number | null;
    renewsOn: string;
    daysLeft: number;
};

export function SeatStepper({
    orgSlug,
    seats,
    seatPrice,
    minimum,
    initialDraft,
    initialCharge,
    renewsOn,
    daysLeft,
}: SeatStepperProps) {
    const [draft, setDraft] = useState(initialDraft);
    const [charge, setCharge] = useState(initialCharge);
    const [loading, startTransition] = useTransition();
    const [saving, startSaving] = useTransition();

    function change(next: number) {
        setDraft(next);
        setCharge(null);
        if (next > seats) {
            startTransition(async () => {
                setCharge(await previewSeatChange(orgSlug, next));
            });
        }
    }

    function save() {
        startSaving(async () => {
            const result = await updateSeats(orgSlug, draft);
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            if (draft > seats) {
                toast(
                    `Seats Updated To ${draft} · ${formatUsd(result.charged ?? 0)} Charged Today`,
                );
            } else {
                toast(`Seats Lowered To ${draft} · New Price From ${renewsOn}`);
            }
        });
    }

    const delta = draft - seats;
    const monthly = `$${draft * seatPrice}/mo`;

    let preview: React.ReactNode = (
        <>
            No Change. <b>{monthly}</b> Renews {renewsOn}.
        </>
    );
    if (delta > 0) {
        preview = (
            <>
                +{delta} seat(s):{" "}
                <b>
                    {loading || charge === null
                        ? "Calculating…"
                        : `${formatUsd(charge)} Today`}
                </b>{" "}
                (Prorated For {daysLeft} Days), Then {monthly} From {renewsOn}.
            </>
        );
    } else if (delta < 0) {
        preview = (
            <>
                {delta} Seat(s): <b>{monthly}</b> From {renewsOn}. No Charge
                Today.
            </>
        );
    }

    return (
        <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-9 items-stretch overflow-hidden rounded-md border border-border bg-card shadow-xs">
                    <button
                        type="button"
                        aria-label="Remove seat"
                        disabled={draft <= minimum}
                        onClick={() => change(draft - 1)}
                        className="inline-flex w-8.5 items-center justify-center text-foreground-secondary hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card"
                    >
                        <MinusIcon className="size-3.5" />
                    </button>
                    <span className="inline-flex min-w-11 items-center justify-center border-x border-border font-semibold tabular-nums">
                        {draft}
                    </span>
                    <button
                        type="button"
                        aria-label="Add seat"
                        onClick={() => change(draft + 1)}
                        className="inline-flex w-8.5 items-center justify-center text-foreground-secondary hover:bg-muted"
                    >
                        <PlusIcon className="size-3.5" />
                    </button>
                </div>
                <p className="min-w-0 grow text-xs leading-normal text-foreground-secondary">
                    {preview}
                </p>
                <Button
                    disabled={delta === 0 || saving}
                    onClick={save}
                    className="hover:bg-primary-hover"
                >
                    {saving ? "Updating…" : "Update Seats"}
                </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
                Billed Through A Stripe Subscription Update With Proration. You
                Can&apos;t Go Below Active Members ({minimum}).
            </p>
        </div>
    );
}
