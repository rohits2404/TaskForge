import { Subscription } from "@/generated/prisma/client";
import { cardLabel, isPaid, PRO_SEAT_PRICE } from "@/lib/billing";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CalendarIcon, CreditCardIcon } from "lucide-react";

function statusBadge(subscription: Subscription | null) {
    if (!subscription || !isPaid(subscription)) {
        return {
            label: "Free",
            className: "border-border bg-muted text-foreground-secondary",
        };
    }
    if (subscription.status === "past_due") {
        return {
            label: "Past Due",
            className:
                "border-destructive-border bg-destructive-soft text-destructive-text",
        };
    }
    if (subscription.cancelAtPeriodEnd && subscription.currentPeriodEnd) {
        return {
            label: `Cancels ${formatDate(subscription.currentPeriodEnd)}`,
            className:
                "border-destructive-border bg-destructive-soft text-destructive-text",
        };
    }
    return {
        label: "Active",
        className: "border-success-border bg-success-soft text-success-text",
    };
}

function renewalLabel(subscription: Subscription | null) {
    if (
        !subscription ||
        !isPaid(subscription) ||
        !subscription.currentPeriodEnd
    ) {
        return "No Renewal";
    }
    const date = formatDate(subscription.currentPeriodEnd);
    return subscription.cancelAtPeriodEnd ? `Ends ${date}` : `Renews ${date}`;
}

type CurrentPlanCardProps = {
    subscription: Subscription | null;
    children?: React.ReactNode;
};

export function CurrentPlanCard({
    subscription,
    children,
}: CurrentPlanCardProps) {
    const paid = subscription !== null && isPaid(subscription);
    const badge = statusBadge(subscription);

    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">Current Plan</span>
                <span
                    className={cn(
                        "inline-flex h-5 items-center rounded-full border px-1.75 text-[11px] font-medium",
                        badge.className,
                    )}
                >
                    {badge.label}
                </span>
            </div>
            <div className="flex flex-col gap-3.5 p-4">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-[-0.02em]">
                        {paid ? "Pro" : "Free"}
                    </span>
                    <span className="text-muted-foreground">
                        {subscription && paid
                            ? `$${PRO_SEAT_PRICE} Per Seat / Month · ${subscription.seats} Seats = $${PRO_SEAT_PRICE * subscription.seats}/mo`
                            : "$0 · Up To 3 Seats And 3 Projects"}
                    </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <CalendarIcon className="size-3.5" />
                        {renewalLabel(subscription)}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <CreditCardIcon className="size-3.5" />
                        {cardLabel(subscription)}
                    </span>
                </div>
                {children && (
                    <div className="flex flex-wrap gap-2">{children}</div>
                )}
            </div>
        </section>
    );
}
