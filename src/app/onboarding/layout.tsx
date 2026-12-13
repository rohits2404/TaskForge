import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/session";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const OnboardingLayout = async ({
    children,
}: {
    children: React.ReactNode;
}) => {
    await requireSession();

    return (
        <div className="flex min-h-svh flex-col bg-subtle bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[18px_18px]">
            <header className="flex items-center justify-between gap-3 px-6 py-4">
                <Brand />
                <Button
                    asChild
                    variant="ghost"
                    className="h-7.5 gap-1.25 px-2.75 text-xs text-foreground-secondary"
                >
                    <Link href="/">
                        <ArrowLeftIcon className="size-3.5" />
                        Back To App
                    </Link>
                </Button>
            </header>
            <main className="flex flex-1 flex-col items-center gap-4 px-4 pt-4 pb-12">
                {children}
            </main>
        </div>
    );
};

export default OnboardingLayout;
