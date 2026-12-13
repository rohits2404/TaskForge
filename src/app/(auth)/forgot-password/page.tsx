import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import React from "react";

const ForgotPasswordPage = () => {
    return (
        <AuthCard
            title="Reset Your Password"
            description="Enter Your Email And We'll Send You a Link To Choose a New One."
        >
            <ForgotPasswordForm />
        </AuthCard>
    );
};

export default ForgotPasswordPage;
