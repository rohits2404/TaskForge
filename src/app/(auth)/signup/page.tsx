import { AuthCard } from "@/components/auth/auth-card";
import { GitHubButton } from "@/components/auth/github-button";
import { OrDivider } from "@/components/auth/or-divider";
import { SignUpForm } from "@/components/auth/sign-up-form";
import React from "react";

const SignUpPage = () => {
    return (
        <AuthCard
            title="Create Your Account"
            description="Free For Up To 3 Seats. No Card Required."
        >
            <GitHubButton label="Sign Up With GitHub" />
            <OrDivider />
            <SignUpForm />
        </AuthCard>
    );
};

export default SignUpPage;
