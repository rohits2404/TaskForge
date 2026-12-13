import type { Subscription } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const FREE_SEATS = 3;
export const PRO_SEAT_PRICE = 16;

const paidStatuses = ["active", "trialing", "past_due"];

export async function getSubscription(organizationId: string) {
    return db.subscription.findUnique({ where: { organizationId } });
}

export function isPaid(subscription: Subscription | null) {
    if (!subscription) {
        return false;
    }
    return (
        subscription.plan === "PRO" &&
        paidStatuses.includes(subscription.status)
    );
}

export function planLabel(subscription: Subscription | null) {
    return isPaid(subscription) ? "Pro" : "Free";
}

export function seatLimit(subscription: Subscription | null) {
    if (subscription && isPaid(subscription)) {
        return subscription.seats;
    }
    return FREE_SEATS;
}

export function cardLabel(subscription: Subscription | null) {
    if (!subscription?.cardBrand || !subscription.cardLast4) {
        return "No Payment Method";
    }
    const brand =
        subscription.cardBrand.charAt(0).toUpperCase() +
        subscription.cardBrand.slice(1);
    return `${brand} Ending ${subscription.cardLast4}`;
}

export async function getSeatUsage(organizationId: string) {
    const subscription = await getSubscription(organizationId);
    const used = await db.member.count({ where: { organizationId } });
    const limit = seatLimit(subscription);
    const pendingInvites = await db.invitation.count({
        where: {
            organizationId,
            status: "pending",
            expiresAt: { gt: new Date() },
        },
    });

    return {
        used,
        limit,
        full: used >= limit,
        percent: Math.min(100, Math.round((used / limit) * 100)),
        paid: isPaid(subscription),
        planLabel: planLabel(subscription),
        pendingInvites,
    };
}

export type SeatUsage = Awaited<ReturnType<typeof getSeatUsage>>;
