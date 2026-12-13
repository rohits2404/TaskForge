import { AuthCard } from "@/components/auth/auth-card";
import { GitHubButton } from "@/components/auth/github-button";
import { LogInForm } from "@/components/auth/log-in-form";
import { OrDivider } from "@/components/auth/or-divider";
import React from "react";

type LoginPageProps = {
    searchParams: Promise<{ reset?: string }>;
};

const LoginPage = async ({ searchParams }: LoginPageProps) => {
    const { reset } = await searchParams;

    return (
        <AuthCard
            title="Log In To TaskForge"
            description="Welcome Back. Pick Up Where Your Team Left Off."
        >
            {reset === "success" && (
                <p role="status" className="text-[13px] text-success-text">
                    Your Password Was Changed. Log In With Your New Password.
                </p>
            )}
            <GitHubButton label="Continue With GitHub" />
            <OrDivider />
            <LogInForm />
        </AuthCard>
    );
};

export default LoginPage;
