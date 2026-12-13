"use client";

import { signUp, SignUpState } from "@/lib/actions/auth";
import { useActionState } from "react";
import { AuthField } from "./auth-field";
import { Button } from "../ui/button";
import Link from "next/link";

const initialState: SignUpState = {};

export function SignUpForm() {
    const [state, formAction, pending] = useActionState(signUp, initialState);

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <AuthField
                id="name"
                name="name"
                label="Full name"
                placeholder="Maya Chen"
                autoComplete="name"
                defaultValue={state.values?.name}
                errors={state.errors?.name}
            />
            <AuthField
                id="email"
                name="email"
                type="email"
                label="Work email"
                placeholder="you@company.com"
                autoComplete="email"
                defaultValue={state.values?.email}
                errors={state.errors?.email}
            />
            <AuthField
                id="password"
                name="password"
                type="password"
                label="Password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                errors={state.errors?.password}
            />
            {state.message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {state.message}
                </p>
            )}
            <Button
                type="submit"
                disabled={pending}
                className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
            >
                {pending ? "Creating Account…" : "Create Account"}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
                By Continuing You Agree To The Terms And Privacy Policy.
            </p>
            <p className="text-center text-xs text-muted-foreground">
                Have An Account?{" "}
                <Link href="/login" className="font-medium text-primary">
                    Log In
                </Link>
            </p>
        </form>
    );
}
