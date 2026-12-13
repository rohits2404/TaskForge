"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ProfileState, updateProfile } from "@/lib/actions/settings";

type ProfileFormProps = {
    user: {
        name: string;
        email: string;
        image: string | null;
        color: string | null;
    };
    initials: string;
};

export function ProfileForm({ user, initials }: ProfileFormProps) {
    const [state, formAction, pending] = useActionState(
        async (previousState: ProfileState, formData: FormData) => {
            const result = await updateProfile(previousState, formData);
            if (result.saved) {
                toast("Profile saved");
            }
            return result;
        },
        {},
    );

    return (
        <form
            action={formAction}
            className="rounded-lg border border-border bg-card shadow-xs"
        >
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">Your Profile</span>
                <span className="text-xs text-muted-foreground">
                    Personal · All Roles
                </span>
            </div>
            <div className="flex flex-col gap-4.5 p-4">
                <ImageUpload
                    name="image"
                    variant="avatar"
                    fallback={initials}
                    color={user.color}
                    defaultUrl={user.image ?? ""}
                />
                <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <Label
                            htmlFor="profile-name"
                            className="text-xs leading-[1.3] text-foreground-secondary"
                        >
                            Full Name
                        </Label>
                        <Input
                            id="profile-name"
                            name="name"
                            defaultValue={state.name ?? user.name}
                            aria-invalid={state.errors?.name ? true : undefined}
                            className="h-9"
                        />
                        {state.errors?.name && (
                            <p className="text-xs text-destructive-text">
                                {state.errors.name[0]}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label
                            htmlFor="profile-email"
                            className="text-xs leading-[1.3] text-foreground-secondary"
                        >
                            Email
                        </Label>
                        <Input
                            id="profile-email"
                            value={user.email}
                            disabled
                            className="h-9 disabled:bg-subtle disabled:text-muted-foreground disabled:opacity-100"
                        />
                        <span className="text-xs text-muted-foreground">
                            Managed By Your Login Provider.
                        </span>
                    </div>
                </div>
                {state.errors?.image && (
                    <p className="text-xs text-destructive-text">
                        {state.errors.image[0]}
                    </p>
                )}
            </div>
            <div className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
                <span className="grow text-xs text-muted-foreground">
                    Visible To Everyone In Your Organizations.
                </span>
                <Button
                    type="submit"
                    disabled={pending}
                    className="h-9 hover:bg-primary-hover"
                >
                    {pending ? "Saving…" : "Save Profile"}
                </Button>
            </div>
        </form>
    );
}
