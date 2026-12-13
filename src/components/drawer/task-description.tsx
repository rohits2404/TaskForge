"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { updateTask } from "@/lib/actions/board";

const boxClasses =
    "w-full rounded-lg border border-border bg-subtle px-3.5 py-3 text-left leading-relaxed whitespace-pre-line text-foreground-secondary";

type TaskDescriptionProps = {
    orgSlug: string;
    taskId: string;
    description: string;
    canEdit: boolean;
};

export function TaskDescription({
    orgSlug,
    taskId,
    description,
    canEdit,
}: TaskDescriptionProps) {
    const [editing, setEditing] = useState(false);
    const [pending, startTransition] = useTransition();

    if (!canEdit) {
        return (
            <div className={boxClasses}>
                {description || "No Description Yet."}
            </div>
        );
    }

    if (!editing) {
        return (
            <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Edit description"
                aria-busy={pending}
                className={cn(boxClasses, "cursor-text hover:border-input")}
            >
                {description || (
                    <span className="text-muted-foreground">
                        Add a Description, Acceptance Criteria, Links…
                    </span>
                )}
            </button>
        );
    }

    return (
        <textarea
            autoFocus
            defaultValue={description}
            placeholder="Add a Description, Acceptance Criteria, Links…"
            aria-label="Description"
            onBlur={(event) => {
                setEditing(false);
                const next = event.target.value.trim();
                if (next === description) return;
                startTransition(async () => {
                    const result = await updateTask(orgSlug, taskId, {
                        description: next,
                    });
                    if (result.error) toast.error(result.error);
                    else toast("Description Saved");
                });
            }}
            className={cn(
                boxClasses,
                "field-sizing-content min-h-24 resize-none outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-3 focus:ring-ring/30",
            )}
        />
    );
}
