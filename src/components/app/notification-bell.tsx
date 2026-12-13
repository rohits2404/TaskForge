"use client";

import { markNotificationsRead } from "@/lib/actions/app";
import { useState, useTransition } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { BellIcon } from "lucide-react";
import Link from "next/link";
import { UserAvatar } from "../user-avatar";
import { cn } from "@/lib/utils";

type NotificationItem = {
    id: string;
    actorName: string;
    actorColor: string | null;
    actorImage: string | null;
    text: string;
    time: string;
    unread: boolean;
    href: string;
};

type NotificationBellProps = {
    orgSlug: string;
    notifications: NotificationItem[];
};

export function NotificationBell({
    orgSlug,
    notifications,
}: NotificationBellProps) {
    const [open, setOpen] = useState(false);
    const [, startTransition] = useTransition();
    const hasUnread = notifications.some((item) => item.unread);

    function markRead() {
        startTransition(async () => {
            await markNotificationsRead(orgSlug);
        });
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={
                        hasUnread ? "Notifications, unread" : "Notifications"
                    }
                    className="relative"
                >
                    <BellIcon />
                    {hasUnread && (
                        <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-90 gap-0 p-0">
                <div className="flex items-center justify-between px-3 py-2.5">
                    <span className="font-semibold">Notifications</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={!hasUnread}
                        onClick={markRead}
                        className="h-7 text-xs"
                    >
                        Mark All Read
                    </Button>
                </div>
                <div className="border-t border-border" />
                {notifications.length === 0 && (
                    <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">
                        You&apos;re All Caught Up.
                    </p>
                )}
                <div className="flex flex-col p-1">
                    {notifications.map((item) => (
                        <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => {
                                setOpen(false);
                                markRead();
                            }}
                            className="flex items-start gap-2.5 rounded-md px-2 py-2 text-[13px] hover:bg-muted"
                        >
                            <UserAvatar
                                name={item.actorName}
                                image={item.actorImage}
                                color={item.actorColor}
                            />
                            <span className="min-w-0 grow">
                                <span className="block">
                                    <b className="font-semibold">
                                        {item.actorName}
                                    </b>{" "}
                                    {item.text}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {item.time}
                                </span>
                            </span>
                            <span
                                className={cn(
                                    "mt-1.5 size-2 shrink-0 rounded-full",
                                    item.unread
                                        ? "bg-primary"
                                        : "bg-transparent",
                                )}
                            />
                        </Link>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
