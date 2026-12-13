import { ShieldIcon, StarIcon, UserIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type RoleStyle = {
    label: string;
    icon: LucideIcon;
    className: string;
};

const roleStyles: Record<string, RoleStyle> = {
    owner: {
        label: "Owner",
        icon: StarIcon,
        className: "border-warning-border bg-warning-soft text-warning-text",
    },
    manager: {
        label: "Manager",
        icon: ShieldIcon,
        className: "border-transparent bg-primary-soft text-primary-text",
    },
    member: {
        label: "Member",
        icon: UserIcon,
        className: "border-border bg-muted text-foreground-secondary",
    },
};

export function RoleBadge({ role }: { role: string }) {
    const style = roleStyles[role] ?? roleStyles.member;

    return (
        <span
            className={cn(
                "inline-flex h-5 items-center gap-1 rounded-sm border pr-1.75 pl-1.5 align-middle text-[11px] font-semibold whitespace-nowrap",
                style.className,
            )}
        >
            <style.icon className="size-3" aria-hidden="true" />
            {style.label}
        </span>
    );
}
