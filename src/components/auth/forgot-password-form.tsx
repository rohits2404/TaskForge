"use client";

import {
    ForgotPasswordState,
    sendPasswordResetEmail,
} from "@/lib/actions/auth";
import { useActionState } from "react";
import { AuthField } from "./auth-field";
import { Button } from "../ui/button";
import Link from "next/link";

const initialState: ForgotPasswordState = {};

export function ForgotPasswordForm() {
    const [state, formAction, pending] = useActionState(
        sendPasswordResetEmail,
        initialState,
    );

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <AuthField
                id="email"
                name="email"
                type="email"
                label="Work email"
                placeholder="you@company.com"
                autoComplete="email"
                defaultValue={state.email}
                errors={state.errors?.email}
            />
            {state.message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {state.message}
                </p>
            )}
            {state.sentTo && (
                <p role="status" className="text-[13px] text-success-text">
                    If {state.sentTo} Has An Account, A Reset Link Is On Its
                    Way.
                </p>
            )}
            <Button
                type="submit"
                disabled={pending}
                className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
            >
                {pending ? "Sending Link…" : "Send Reset Link"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
                Remembered It?{" "}
                <Link href="/login" className="font-medium text-primary">
                    Log In
                </Link>
            </p>
        </form>
    );
}
