"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { UserAvatar } from "../user-avatar";
import {
    ChevronsUpDownIcon,
    LogOutIcon,
    MoonIcon,
    UserIcon,
} from "lucide-react";
import { RoleBadge } from "../role-badge";
import Link from "next/link";
import { ThemeSegment } from "../theme-switch";

type UserMenuProps = {
    user: {
        name: string;
        email: string;
        image?: string | null;
        color?: string | null;
    };
    role: string;
    orgSlug: string;
};

export function UserMenu({ user, role, orgSlug }: UserMenuProps) {
    const router = useRouter();

    async function logOut() {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md p-1.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                <UserAvatar
                    name={user.name}
                    image={user.image}
                    color={user.color}
                    size="lg"
                />
                <span className="flex min-w-0 grow flex-col">
                    <span className="truncate text-xs font-semibold">
                        {user.name}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                        {user.email}
                    </span>
                </span>
                <ChevronsUpDownIcon className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side="top"
                align="start"
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
            >
                <DropdownMenuLabel className="flex items-center gap-2 font-normal text-foreground">
                    <span className="min-w-0 grow">
                        <span className="block truncate text-xs font-semibold">
                            {user.name}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                            {user.email}
                        </span>
                    </span>
                    <RoleBadge role={role} />
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={`/${orgSlug}/settings`}>
                        <UserIcon />
                        Profile
                    </Link>
                </DropdownMenuItem>
                <div className="flex items-center gap-2 px-2 py-1.5 text-sm">
                    <MoonIcon className="size-4 text-muted-foreground" />
                    <span className="grow">Theme</span>
                    <ThemeSegment />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={logOut}>
                    <LogOutIcon />
                    Log Out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
