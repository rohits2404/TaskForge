"use client";

import { inviteTeam, InviteTeamState } from "@/lib/actions/organizations";
import { useActionState, useState } from "react";
import { Card } from "../ui/card";
import { RoleBadge } from "../role-badge";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { ChevronDownIcon, MailIcon, UsersIcon, XIcon } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

const freeSeats = 3;

export function InviteTeamForm({ orgSlug }: { orgSlug: string }) {
    const [state, formAction, pending] = useActionState(
        async (previousState: InviteTeamState, formData: FormData) =>
            inviteTeam(orgSlug, previousState, formData),
        {},
    );
    const [draft, setDraft] = useState("");
    const [emails, setEmails] = useState<string[]>([]);

    function addEmail() {
        const email = draft.trim().toLowerCase();
        if (email.indexOf("@") < 1 || emails.includes(email)) {
            return;
        }
        setEmails([...emails, email]);
        setDraft("");
    }

    function removeEmail(email: string) {
        setEmails(emails.filter((item) => item !== email));
    }

    const seats = emails.length + 1;
    const overLimit = seats > freeSeats;

    return (
        <form action={formAction} className="w-full max-w-150">
            <Card className="gap-0 rounded-lg border border-border p-0 text-[13px] ring-0">
                <div className="flex flex-col gap-5 p-7">
                    <div>
                        <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                            Invite Your Team
                        </h1>
                        <p className="mt-0.5 text-muted-foreground">
                            Invitees Get An Email Link And Join As{" "}
                            <RoleBadge role="member" /> Unless You Choose
                            Otherwise.
                        </p>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label
                            htmlFor="onboarding-email"
                            className="text-xs text-foreground-secondary"
                        >
                            Email Addresses
                        </Label>
                        <div className="flex gap-2">
                            <Input
                                id="onboarding-email"
                                type="email"
                                value={draft}
                                onChange={(event) =>
                                    setDraft(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        addEmail();
                                    }
                                }}
                                placeholder="name@company.com"
                                className="h-9"
                            />
                            <div className="relative flex shrink-0 items-center">
                                <select
                                    name="role"
                                    aria-label="Role for invitees"
                                    className="h-9 min-w-32 cursor-pointer appearance-none rounded-md border border-border bg-card pr-7 pl-3 shadow-xs outline-none focus:border-primary"
                                >
                                    <option value="member">Member</option>
                                    <option value="manager">Manager</option>
                                </select>
                                <ChevronDownIcon className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addEmail}
                                className="h-9"
                            >
                                Add
                            </Button>
                        </div>
                    </div>
                    {emails.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {emails.map((email) => (
                                <span
                                    key={email}
                                    className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-muted pr-1 pl-2.5 text-xs"
                                >
                                    {email}
                                    <input
                                        type="hidden"
                                        name="email"
                                        value={email}
                                    />
                                    <button
                                        type="button"
                                        aria-label={`Remove ${email}`}
                                        onClick={() => removeEmail(email)}
                                        className="inline-flex rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                                    >
                                        <XIcon className="size-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                    <div
                        className={cn(
                            "flex items-center gap-2.5 rounded-lg border py-2.5 pr-3 pl-3.5 leading-normal",
                            overLimit
                                ? "border-warning-border bg-warning-soft text-warning-text"
                                : "border-transparent bg-primary-soft text-primary-text",
                        )}
                    >
                        <UsersIcon className="size-4 shrink-0" />
                        <div>
                            <b>Free Plan Includes {freeSeats} Seats.</b> You +{" "}
                            {emails.length} Invite(s) = {seats} Of {freeSeats}.{" "}
                            {overLimit
                                ? "Extra Invitees Wait Until You Upgrade."
                                : "Upgrade Any Time For Seat-Based Billing."}
                        </div>
                    </div>
                    {state.message && (
                        <p
                            role="alert"
                            className="text-[13px] text-destructive-text"
                        >
                            {state.message}
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
                    <span className="grow text-xs text-muted-foreground">
                        Step 2 Of 3
                    </span>
                    <Button
                        asChild
                        variant="outline"
                        className="h-11 rounded-lg px-4.5 text-sm"
                    >
                        <Link href={`/onboarding/${orgSlug}/done`}>
                            Skip For Now
                        </Link>
                    </Button>
                    <Button
                        type="submit"
                        disabled={emails.length === 0 || pending}
                        className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
                    >
                        <MailIcon />
                        {pending
                            ? "Sending…"
                            : `Send ${emails.length} Invite(s)`}
                    </Button>
                </div>
            </Card>
        </form>
    );
}
