"use client";

import {
    acceptInvitation,
    AcceptInviteState,
    declineInvitation,
} from "@/lib/actions/invite";
import { useActionState } from "react";
import { AuthField } from "../auth/auth-field";
import { Button } from "../ui/button";

type AcceptInviteFormProps = {
    invitationId: string;
    email: string;
    signedIn: boolean;
    hasAccount: boolean;
};

export function AcceptInviteForm({
    invitationId,
    email,
    signedIn,
    hasAccount,
}: AcceptInviteFormProps) {
    const [state, formAction, pending] = useActionState(
        async (previousState: AcceptInviteState, formData: FormData) =>
            acceptInvitation(invitationId, previousState, formData),
        {},
    );

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <AuthField id="invite-email" label="Email" value={email} readOnly />
            {!signedIn && (
                <AuthField
                    id="password"
                    name="password"
                    type="password"
                    label={hasAccount ? "Password" : "Choose a Password"}
                    placeholder={
                        hasAccount
                            ? "Your TaskForge Password"
                            : "At Least 8 Characters"
                    }
                    autoComplete={
                        hasAccount ? "current-password" : "new-password"
                    }
                    errors={state.errors?.password}
                />
            )}
            {state.message && (
                <p role="alert" className="text-[13px] text-destructive-text">
                    {state.message}
                </p>
            )}
            <div className="flex gap-2">
                <Button
                    type="submit"
                    variant="outline"
                    formAction={declineInvitation.bind(null, invitationId)}
                    formNoValidate
                    className="h-11 grow rounded-lg text-sm"
                >
                    Decline
                </Button>
                <Button
                    type="submit"
                    disabled={pending}
                    className="h-11 grow rounded-lg text-sm hover:bg-primary-hover"
                >
                    {pending ? "Joining…" : "Accept & Join"}
                </Button>
            </div>
        </form>
    );
}
