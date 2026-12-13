import { InviteTeamForm } from "@/components/onboarding/invite-team-form";
import { OnboardingSteps } from "@/components/onboarding/onboarding-steps";
import { getMembership } from "@/lib/organizations";
import React from "react";

const OnboardingInvitePage = async ({
    params,
}: PageProps<"/onboarding/[orgSlug]/invite">) => {
    const { orgSlug } = await params;
    await getMembership(orgSlug);

    return (
        <>
            <OnboardingSteps current={2} />
            <InviteTeamForm orgSlug={orgSlug} />
        </>
    );
};

export default OnboardingInvitePage;
