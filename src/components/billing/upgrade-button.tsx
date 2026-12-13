"use client";

import { useFormStatus } from "react-dom";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { startCheckout } from "@/lib/actions/billing";

function SubmitButton({ className }: { className?: string }) {
    const { pending } = useFormStatus();
    return (
        <Button
            type="submit"
            disabled={pending}
            className={cn("hover:bg-primary-hover", className)}
        >
            {pending ? "Opening Stripe…" : "Upgrade To Pro"}
        </Button>
    );
}

type UpgradeButtonProps = {
    orgSlug: string;
    className?: string;
};

export function UpgradeButton({ orgSlug, className }: UpgradeButtonProps) {
    return (
        <form action={startCheckout.bind(null, orgSlug)} className={className}>
            <SubmitButton className={className ? "w-full" : undefined} />
        </form>
    );
}
