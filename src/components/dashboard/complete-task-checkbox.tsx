"use client";

import { useTransition } from "react";
import { Checkbox } from "../ui/checkbox";
import { completeTask } from "@/lib/actions/orgSlug";

type CompleteTaskCheckboxProps = {
    orgSlug: string;
    taskId: string;
    title: string;
};

export function CompleteTaskCheckbox({
    orgSlug,
    taskId,
    title,
}: CompleteTaskCheckboxProps) {
    const [pending, startTransition] = useTransition();

    return (
        <Checkbox
            aria-label={`Mark "${title}" complete`}
            disabled={pending}
            checked={pending}
            onCheckedChange={() =>
                startTransition(async () => {
                    await completeTask(orgSlug, taskId);
                })
            }
        />
    );
}
