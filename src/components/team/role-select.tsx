"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { changeMemberRole } from "@/lib/actions/team";

const roles = [
    { value: "owner", label: "Owner" },
    { value: "manager", label: "Manager" },
    { value: "member", label: "Member" },
];

type RoleSelectProps = {
    orgSlug: string;
    memberId: string;
    memberName: string;
    role: string;
    lockedReason: string;
};

export function RoleSelect({
    orgSlug,
    memberId,
    memberName,
    role,
    lockedReason,
}: RoleSelectProps) {
    const [value, setValue] = useState(role);
    const [pending, startTransition] = useTransition();

    function handleChange(nextRole: string) {
        const previousRole = value;
        setValue(nextRole);
        startTransition(async () => {
            const result = await changeMemberRole(orgSlug, memberId, nextRole);
            if (!result.ok) {
                setValue(previousRole);
                toast.error(`Couldn't Change ${memberName}'s Role. Try Again.`);
                return;
            }
            const label = roles.find(
                (option) => option.value === nextRole,
            )?.label;
            const article = nextRole === "owner" ? "an" : "a";
            toast(`${memberName} Is Now ${article} ${label}`);
        });
    }

    const select = (
        <span className="relative inline-flex items-center">
            <select
                value={value}
                onChange={(event) => handleChange(event.target.value)}
                disabled={lockedReason !== "" || pending}
                aria-label={`Role for ${memberName}`}
                className="h-7.5 min-w-24 cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-2.25 text-[12.5px] shadow-xs outline-none focus:border-primary disabled:cursor-not-allowed disabled:text-muted-foreground"
            >
                {roles.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
        </span>
    );

    if (lockedReason === "") {
        return select;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span tabIndex={0}>{select}</span>
            </TooltipTrigger>
            <TooltipContent>{lockedReason}</TooltipContent>
        </Tooltip>
    );
}
