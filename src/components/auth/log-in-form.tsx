"use client";

import {
    logIn,
    LogInState,
    MagicLinkState,
    sendMagicLink,
} from "@/lib/actions/auth";
import { useActionState } from "react";
import { AuthField } from "./auth-field";
import Link from "next/link";
import { Button } from "../ui/button";
import { MailIcon } from "lucide-react";

const initialState: LogInState = {};
const initialMagicLinkState: MagicLinkState = {};

export function LogInForm() {
    const [state, formAction, pending] = useActionState(logIn, initialState);
    const [magicLinkState, magicLinkAction, magicLinkPending] = useActionState(
        sendMagicLink,
        initialMagicLinkState,
    );

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <AuthField
                id="email"
                name="email"
                type="email"
                label="Work email"
                placeholder="maya@acmestudio.dev"
                autoComplete="email"
                defaultValue={state.email ?? magicLinkState.email}
                errors={state.errors?.email ?? magicLinkState.errors?.email}
            />
            <AuthField
                id="password"
                name="password"
                type="password"
                label="Password"
                labelAction={
                    <Link
                        href="/forgot-password"
                        className="text-xs text-primary"
                    >
                        Forgot Password?
                    </Link>
                }
                placeholder="••••••••••"
                autoComplete="current-password"
                errors={state.errors?.password}
            />
            {state.message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {state.message}
                </p>
            )}
            {magicLinkState.message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {magicLinkState.message}
                </p>
            )}
            {magicLinkState.sentTo && (
                <p role="status" className="text-[13px] text-success-text">
                    Check Your Inbox: We Sent A Sign-In Link To{" "}
                    {magicLinkState.sentTo}.
                </p>
            )}
            <Button
                type="submit"
                disabled={pending}
                className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
            >
                {pending ? "Logging In…" : "Log In"}
            </Button>
            <Button
                type="submit"
                formAction={magicLinkAction}
                variant="ghost"
                disabled={magicLinkPending}
                className="h-11 rounded-lg text-sm text-foreground-secondary"
            >
                <MailIcon />
                {magicLinkPending ? "Sending Link…" : "Email Me A Magic Link"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
                No Account?{" "}
                <Link href="/signup" className="font-medium text-primary">
                    Create One
                </Link>
            </p>
        </form>
    );
}
