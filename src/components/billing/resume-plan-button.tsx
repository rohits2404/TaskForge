"use client";

import { resumeSubscription } from "@/lib/actions/billing";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";

type ResumePlanButtonProps = {
    orgSlug: string;
};

export function ResumePlanButton({ orgSlug }: ResumePlanButtonProps) {
    const [pending, startTransition] = useTransition();

    function handleResume() {
        startTransition(async () => {
            const result = await resumeSubscription(orgSlug);
            if (!result.ok) {
                toast.error(result.message);
                return;
            }
            toast(result.message);
        });
    }

    return (
        <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={handleResume}
            className="h-7.5 text-xs"
        >
            Resume Plan
        </Button>
    );
}
