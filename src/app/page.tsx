import { getMemberships } from "@/lib/organizations";
import { requireSession } from "@/lib/session";
import { redirect } from "next/navigation";
import React from "react";

const Home = async () => {
    const { session, user } = await requireSession();
    const memberships = await getMemberships(user.id);

    if (memberships.length === 0) {
        redirect("/onboarding");
    }

    const active = memberships.find(
        (membership) =>
            membership.organizationId === session.activeOrganizationId,
    );
    const organization = (active ?? memberships[0]).organization;

    redirect(`/${organization.slug}`);
};

export default Home;
