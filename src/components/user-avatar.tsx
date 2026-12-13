import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const colors = [
    "#6D28D9",
    "#1D4ED8",
    "#BE185D",
    "#0F766E",
    "#15803D",
    "#C2410C",
    "#7C3AED",
    "#0369A1",
];

export function initialsOf(name: string) {
    const words = name.trim().split(/\s+/);
    const first = words[0]?.charAt(0) ?? "";
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
    return (first + last).toUpperCase();
}

function colorOf(name: string) {
    let total = 0;
    for (const character of name) {
        total += character.charCodeAt(0);
    }
    return colors[total % colors.length];
}

const sizeClasses = { xs: "size-5", sm: "size-6", lg: "size-8" };
const textClasses = { xs: "text-[9px]", sm: "text-[10px]", lg: "text-xs" };

type UserAvatarProps = {
    name: string;
    image?: string | null;
    color?: string | null;
    size?: "xs" | "sm" | "lg";
    className?: string;
    decorative?: boolean;
};

export function UserAvatar({
    name,
    image,
    color,
    size = "sm",
    className,
    decorative,
}: UserAvatarProps) {
    return (
        <Avatar
            aria-hidden={decorative || undefined}
            className={cn(sizeClasses[size], className)}
        >
            {image && <AvatarImage src={image} alt="" />}
            <AvatarFallback
                style={{ backgroundColor: color ?? colorOf(name) }}
                className={cn(
                    "font-semibold tracking-[0.02em] text-white",
                    textClasses[size],
                )}
            >
                {initialsOf(name)}
            </AvatarFallback>
        </Avatar>
    );
}
