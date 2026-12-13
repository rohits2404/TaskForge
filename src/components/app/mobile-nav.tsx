"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/button";
import { MenuIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";

export function MobileNav({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [openedOn, setOpenedOn] = useState<string | null>(null);
    const open = openedOn === pathname;

    return (
        <>
            <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation"
                onClick={() => setOpenedOn(pathname)}
                className="min-[821px]:hidden"
            >
                <MenuIcon />
            </Button>
            <Sheet
                open={open}
                onOpenChange={(next) => setOpenedOn(next ? pathname : null)}
            >
                <SheetContent
                    side="left"
                    showCloseButton={false}
                    className="w-68 gap-0 p-0 data-[side=left]:w-68"
                >
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    {children}
                </SheetContent>
            </Sheet>
        </>
    );
}
