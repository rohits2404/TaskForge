import { PRO_SEAT_PRICE, SeatUsage } from "@/lib/billing";
import { SeatUsageBar } from "./seat-usage-bar";

type SeatsCardProps = {
    seats: SeatUsage;
    children?: React.ReactNode;
};

export function SeatsCard({ seats, children }: SeatsCardProps) {
    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="font-semibold">Seats</span>
                <span className="text-[12.5px] text-muted-foreground tabular-nums">
                    {seats.used} Used · {seats.limit}{" "}
                    {seats.paid ? "Purchased" : "Included"}
                </span>
            </div>
            <div className="flex flex-col gap-3.5 p-4">
                <div className="flex items-center gap-3">
                    <SeatUsageBar percent={seats.percent} size="lg" />
                    <span className="font-semibold tabular-nums">
                        {seats.percent}%
                    </span>
                </div>
                {seats.paid ? (
                    children
                ) : (
                    <p className="text-[12.5px] text-muted-foreground">
                        The Free plan includes 3 seats. Upgrade to Pro to buy
                        more, ${PRO_SEAT_PRICE} per seat per month.
                    </p>
                )}
            </div>
        </section>
    );
}
