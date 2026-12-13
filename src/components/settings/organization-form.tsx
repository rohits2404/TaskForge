"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { GatedButton } from "@/components/gated-button";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    type OrganizationSettingsState,
    updateOrganizationSettings,
} from "@/lib/actions/settings";

type OrganizationFormProps = {
    organization: {
        name: string;
        slug: string;
        logo: string | null;
        color: string | null;
    };
    canEdit: boolean;
    roleLabel: string;
    owner: { name: string; email: string } | null;
};

export function OrganizationForm({
    organization,
    canEdit,
    roleLabel,
    owner,
}: OrganizationFormProps) {
    const [state, formAction, pending] = useActionState(
        async (
            previousState: OrganizationSettingsState,
            formData: FormData,
        ) => {
            const result = await updateOrganizationSettings(
                organization.slug,
                previousState,
                formData,
            );
            if (result.saved) {
                toast("Organization Saved");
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
            <div className="flex min-h-13 items-center border-b border-border px-4 py-2.5">
                <span className="font-semibold">Organization</span>
            </div>
            <div className="flex flex-col gap-4.5 p-4">
                <div className="flex max-w-105 flex-col gap-1.5">
                    <Label
                        htmlFor="organization-name"
                        className="text-xs leading-[1.3] text-foreground-secondary"
                    >
                        Organization Name
                    </Label>
                    <Input
                        id="organization-name"
                        name="name"
                        defaultValue={state.name ?? organization.name}
                        disabled={!canEdit}
                        aria-invalid={state.errors?.name ? true : undefined}
                        className="h-9 disabled:bg-subtle disabled:text-muted-foreground disabled:opacity-100"
                    />
                    {state.errors?.name && (
                        <p className="text-xs text-destructive-text">
                            {state.errors.name[0]}
                        </p>
                    )}
                </div>
                <div className="flex max-w-105 flex-col gap-1.5">
                    <Label
                        htmlFor="organization-slug"
                        className="text-xs leading-[1.3] text-foreground-secondary"
                    >
                        URL
                    </Label>
                    <div className="flex items-stretch">
                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-border bg-subtle px-2.5 text-[13px] whitespace-nowrap text-muted-foreground">
                            taskforge.app/
                        </span>
                        <Input
                            id="organization-slug"
                            value={organization.slug}
                            disabled
                            className="h-9 rounded-l-none disabled:bg-subtle disabled:text-muted-foreground disabled:opacity-100"
                        />
                    </div>
                    <span className="text-xs text-muted-foreground">
                        Changing The URL Breaks Existing Links. Contact Support.
                    </span>
                </div>
                <div className="flex flex-col gap-1.5">
                    <span className="text-xs leading-[1.3] font-medium text-foreground-secondary">
                        Logo
                    </span>
                    <ImageUpload
                        name="logo"
                        fallback={organization.name.charAt(0).toUpperCase()}
                        color={organization.color}
                        defaultUrl={organization.logo ?? ""}
                        buttonLabel="Upload New"
                        compact
                        removable
                        hint="PNG or SVG, 256 px+"
                        disabled={!canEdit}
                    />
                    {state.errors?.logo && (
                        <p className="text-xs text-destructive-text">
                            {state.errors.logo[0]}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
                <span className="grow text-xs text-muted-foreground">
                    Changes Are Recorded In The Audit Log.
                </span>
                {canEdit ? (
                    <Button
                        type="submit"
                        disabled={pending}
                        className="h-9 hover:bg-primary-hover"
                    >
                        {pending ? "Saving…" : "Save Changes"}
                    </Button>
                ) : (
                    <GatedButton
                        allowed={false}
                        requires="owner"
                        icon={null}
                        organizationName={organization.name}
                        roleLabel={roleLabel}
                        owner={owner}
                        type="button"
                        className="h-9"
                    >
                        Save Changes
                    </GatedButton>
                )}
            </div>
        </form>
    );
}
