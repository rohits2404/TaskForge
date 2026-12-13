import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";

type ResetPasswordPageProps = {
    searchParams: Promise<{ token?: string; error?: string }>;
};

const ResetPasswordPage = async ({ searchParams }: ResetPasswordPageProps) => {
    const { token, error } = await searchParams;

    if (!token || error) {
        return (
            <AuthCard
                title="This Link Doesn't work Anymore"
                description="Reset Links Work Once And Expire After An Hour."
            >
                <Button asChild className="h-11 rounded-lg text-sm">
                    <Link href="/forgot-password">Send a New Link</Link>
                </Button>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Choose a New Password"
            description="You'll Use It The Next Time You Log In."
        >
            <ResetPasswordForm token={token} />
        </AuthCard>
    );
};

export default ResetPasswordPage;
