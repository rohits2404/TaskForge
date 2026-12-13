import { auditFromStripe } from "@/lib/audit";
import { formatDateTime, formatUsd } from "@/lib/format";
import { stripe, syncSubscription } from "@/lib/stripe";
import Stripe from "stripe";

async function recordPayment(
    event: Stripe.Event,
    organizationId: string,
    cardLast4: string | null,
) {
    if (event.type === "invoice.paid") {
        const invoice = event.data.object;
        const amount = formatUsd(invoice.amount_paid);
        await auditFromStripe(organizationId, event.id, {
            category: "BILLING",
            action: "invoice.paid",
            description: `Invoice ${invoice.number} Paid · ${amount}`,
            changes: [
                { field: "status", before: "Open", after: "Paid" },
                { field: "amount", before: "—", after: amount },
            ],
        });
    }

    if (event.type === "invoice.payment_failed") {
        const invoice = event.data.object;
        const card = cardLast4 ? `Card Ending ${cardLast4}` : "The Card";
        const nextTry = invoice.next_payment_attempt
            ? formatDateTime(new Date(invoice.next_payment_attempt * 1000))
            : "—";
        await auditFromStripe(organizationId, event.id, {
            category: "BILLING",
            action: "payment.failed",
            description: invoice.next_payment_attempt
                ? `${card} Declined, Automatic Retry Scheduled`
                : `${card} Declined`,
            changes: [
                {
                    field: "attempt",
                    before: "—",
                    after: String(invoice.attempt_count),
                },
                { field: "next retry", before: "—", after: nextTry },
            ],
        });
    }
}

function customerIdOf(event: Stripe.Event) {
    switch (event.type) {
        case "checkout.session.completed":
        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
        case "invoice.paid":
        case "invoice.payment_failed": {
            const customer = event.data.object.customer;
            return typeof customer === "string" ? customer : null;
        }
        default:
            return null;
    }
}

export async function POST(request: Request) {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature") ?? "";

    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET ?? "",
        );
    } catch {
        return new Response("Invalid Signature", { status: 400 });
    }

    const customerId = customerIdOf(event);
    if (customerId) {
        const subscription = await syncSubscription(customerId);
        if (subscription) {
            await recordPayment(
                event,
                subscription.organizationId,
                subscription.cardLast4,
            );
        }
    }

    return Response.json({ received: true });
}
