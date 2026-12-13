import { NextResponse, type NextRequest } from "next/server";
import { stripe, syncSubscription } from "@/lib/stripe";

export async function GET(request: NextRequest) {
    const sessionId = request.nextUrl.searchParams.get("session_id");
    if (!sessionId) {
        return NextResponse.redirect(new URL("/", process.env.BETTER_AUTH_URL));
    }

    const checkout = await stripe.checkout.sessions.retrieve(sessionId);
    const customerId =
        typeof checkout.customer === "string" ? checkout.customer : null;
    const subscription = customerId ? await syncSubscription(customerId) : null;
    if (!subscription) {
        return NextResponse.redirect(new URL("/", process.env.BETTER_AUTH_URL));
    }

    return NextResponse.redirect(
        new URL(
            `/${subscription.organization.slug}/billing`,
            process.env.BETTER_AUTH_URL,
        ),
    );
}
