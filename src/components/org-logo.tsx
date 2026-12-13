import Image from "next/image";
import { cn } from "@/lib/utils";

type OrgLogoProps = {
    name: string;
    logo: string | null;
    color?: string | null;
    className?: string;
};

export function OrgLogo({ name, logo, color, className }: OrgLogoProps) {
    const classes = cn(
        "inline-flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary text-[22px] font-bold text-white",
        className,
    );

    if (logo) {
        return (
            <Image
                src={logo}
                alt={`${name} logo`}
                width={56}
                height={56}
                unoptimized
                className={cn(classes, "object-cover")}
            />
        );
    }

    return (
        <span
            className={classes}
            style={{ backgroundColor: color ?? undefined }}
        >
            {name.charAt(0).toUpperCase()}
        </span>
    );
}
