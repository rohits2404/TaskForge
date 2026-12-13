import { CreateOrganizationForm } from "@/components/onboarding/create-organization-form";
import { OnboardingSteps } from "@/components/onboarding/onboarding-steps";
import React from "react";

const OnboardingPage = () => {
    return (
        <>
            <OnboardingSteps current={1} />
            <CreateOrganizationForm />
        </>
    );
};

export default OnboardingPage;
