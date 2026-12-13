"use server";

import { cookies, headers } from "next/headers";
import { auth } from "../auth";
import { redirect } from "next/navigation";
import { getMembership } from "../organizations";
import { readCookieName } from "../notifications";
import { revalidatePath } from "next/cache";

export async function switchOrganization(slug: string) {
    await auth.api.setActiveOrganization({
        body: { organizationSlug: slug },
        headers: await headers(),
    });
    redirect(`/${slug}`);
}

export async function markNotificationsRead(orgSlug: string) {
    await getMembership(orgSlug);
    const cookieStore = await cookies();
    cookieStore.set(readCookieName(orgSlug), new Date().toISOString(), {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
    });
    revalidatePath(`/${orgSlug}`, "layout");
}
