import Stripe from "stripe";
import { FREE_SEATS } from "./billing";
import { db } from "./db";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");

export const PRO_PRICE_LOOKUP_KEY = "taskforge_pro_monthly";

export async function getProPrice() {
    const { data } = await stripe.prices.list({
        lookup_keys: [PRO_PRICE_LOOKUP_KEY],
        active: true,
        limit: 1,
    });
    if (!data[0]) {
        throw new Error(
            `No Stripe Price With The Lookup Key ${PRO_PRICE_LOOKUP_KEY}`,
        );
    }
    return data[0];
}

export async function syncSubscription(customerId: string) {
    const record = await db.subscription.findUnique({
        where: { stripeCustomerId: customerId },
        include: { organization: true },
    });
    if (!record) {
        return null;
    }

    const { data } = await stripe.subscriptions.list({
        customer: customerId,
        status: "all",
        limit: 1,
        expand: ["data.default_payment_method"],
    });
    const subscription = data[0];
    if (!subscription) {
        return record;
    }

    const item = subscription.items.data[0];
    const paymentMethod = subscription.default_payment_method;
    const card =
        paymentMethod && typeof paymentMethod === "object"
            ? paymentMethod.card
            : null;

    return db.subscription.update({
        where: { id: record.id },
        data: {
            stripeSubscriptionId: subscription.id,
            plan: "PRO",
            status: subscription.status,
            seats: item ? (item.quantity ?? FREE_SEATS) : FREE_SEATS,
            currentPeriodEnd: item
                ? new Date(item.current_period_end * 1000)
                : null,
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            cardBrand: card ? card.brand : null,
            cardLast4: card ? card.last4 : null,
        },
        include: { organization: true },
    });
}

export async function previewSeatCharge(
    stripeCustomerId: string,
    stripeSubscriptionId: string,
    seats: number,
) {
    const subscription =
        await stripe.subscriptions.retrieve(stripeSubscriptionId);
    const item = subscription.items.data[0];
    const preview = await stripe.invoices.createPreview({
        customer: stripeCustomerId,
        subscription: stripeSubscriptionId,
        subscription_details: {
            items: [{ id: item.id, quantity: seats }],
            proration_behavior: "always_invoice",
        },
    });
    return preview.amount_due;
}

export async function getInvoices(customerId: string) {
    const { data } = await stripe.invoices.list({
        customer: customerId,
        limit: 12,
    });
    return data.map((invoice) => ({
        id: invoice.id,
        number: invoice.number ?? "Draft",
        date: new Date(invoice.created * 1000),
        seats: invoice.lines.data[0]?.quantity ?? null,
        amount: invoice.amount_paid > 0 ? invoice.amount_paid : invoice.total,
        status: invoice.status ?? "draft",
        pdf: invoice.invoice_pdf ?? null,
    }));
}

export type InvoiceRow = Awaited<ReturnType<typeof getInvoices>>[number];
