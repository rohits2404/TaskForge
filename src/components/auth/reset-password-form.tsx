"use client";

import { resetPassword, ResetPasswordState } from "@/lib/actions/auth";
import { useActionState } from "react";
import { AuthField } from "./auth-field";
import { Button } from "../ui/button";

const initialState: ResetPasswordState = {};

export function ResetPasswordForm({ token }: { token: string }) {
    const [state, formAction, pending] = useActionState(
        resetPassword,
        initialState,
    );
    const message = state.message ?? state.errors?.token?.[0];

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <input type="hidden" name="token" value={token} />
            <AuthField
                id="password"
                name="password"
                type="password"
                label="New password"
                placeholder="At Least 8 Characters"
                autoComplete="new-password"
                errors={state.errors?.password}
            />
            {message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {message}
                </p>
            )}
            <Button
                type="submit"
                disabled={pending}
                className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
            >
                {pending ? "Saving…" : "Save New Password"}
            </Button>
        </form>
    );
}
