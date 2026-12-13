"use client";

import { CheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
    {
        name: "Free",
        price: "$0",
        unit: "Up To 3 Seats",
        features: [
            "3 Projects",
            "Owner / Manager / Member Roles",
            "7-Day Audit Log",
            "Default Statuses",
        ],
    },
    {
        name: "Pro",
        price: "$16",
        unit: "Per Seat / Month",
        features: [
            "Unlimited Projects",
            "Custom Board Statuses",
            "90-Day Audit Log",
            "Seat-Based Billing",
        ],
    },
    {
        name: "Agency",
        price: "$29",
        unit: "Per Seat / Month",
        features: [
            "Everything In Pro",
            "Client Guest Access",
            "1-Year Audit Log",
            "SSO (SAML)",
        ],
    },
];

type PlanCardsProps = {
    currentPlan: string;
    actions?: Record<string, React.ReactNode>;
};

export function PlanCards({ currentPlan, actions = {} }: PlanCardsProps) {
    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">Plans</span>
                <span className="text-xs text-muted-foreground">
                    Prices In USD, Billed Monthly Per Seat
                </span>
            </div>
            <div className="grid gap-3 p-4 md:grid-cols-3">
                {plans.map((plan) => {
                    const isCurrent = plan.name === currentPlan;
                    return (
                        <div
                            key={plan.name}
                            className={cn(
                                "flex flex-col gap-2.5 rounded-lg border border-border bg-card p-4",
                                isCurrent &&
                                    "border-primary ring-1 ring-primary",
                            )}
                        >
                            <div className="flex items-center">
                                <span className="grow font-semibold">
                                    {plan.name}
                                </span>
                                {isCurrent && (
                                    <span className="inline-flex h-5 items-center rounded-full bg-primary-soft px-1.75 text-[11px] font-medium text-primary-text">
                                        Current
                                    </span>
                                )}
                            </div>
                            <div>
                                <span className="text-2xl font-semibold tracking-[-0.02em]">
                                    {plan.price}
                                </span>{" "}
                                <span className="text-[12.5px] text-muted-foreground">
                                    {plan.unit}
                                </span>
                            </div>
                            <ul className="flex flex-1 flex-col gap-1.5 text-xs text-foreground-secondary">
                                {plan.features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-center gap-1.5"
                                    >
                                        <CheckIcon className="size-4 text-success-text" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            {isCurrent && (
                                <Button
                                    variant="outline"
                                    disabled
                                    className="mt-1 w-full"
                                >
                                    Current Plan
                                </Button>
                            )}
                            {!isCurrent && plan.name === "Agency" && (
                                <Button
                                    variant="outline"
                                    className="mt-1 w-full"
                                    onClick={() =>
                                        toast(
                                            "Thanks! We'll Email You About Agency Within One Business Day.",
                                        )
                                    }
                                >
                                    Talk To Sales
                                </Button>
                            )}
                            {!isCurrent && actions[plan.name]}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
