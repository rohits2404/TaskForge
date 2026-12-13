import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatUsd } from "@/lib/format";
import type { InvoiceRow } from "@/lib/stripe";
import { cn } from "@/lib/utils";

const columns =
    "grid grid-cols-[minmax(120px,1fr)_minmax(120px,1fr)_70px_90px_80px_44px] items-center gap-3 px-4";

const statusStyles: Record<string, string> = {
    paid: "border-success-border bg-success-soft text-success-text",
    open: "border-warning-border bg-warning-soft text-warning-text",
    uncollectible:
        "border-destructive-border bg-destructive-soft text-destructive-text",
};

export function InvoiceTable({ invoices }: { invoices: InvoiceRow[] }) {
    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center border-b border-border px-4 py-2.5">
                <span className="font-semibold">Invoice History</span>
            </div>
            {invoices.length === 0 ? (
                <p className="p-8 text-center text-muted-foreground">
                    No Invoices Yet. Invoices Appear After Your First Payment.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <div
                        role="table"
                        aria-label="Invoices"
                        className="min-w-155"
                    >
                        <div
                            role="row"
                            className={`${columns} min-h-9 border-b border-border bg-subtle text-xs font-medium text-muted-foreground`}
                        >
                            <span role="columnheader">Invoice</span>
                            <span role="columnheader">Date</span>
                            <span role="columnheader">Seats</span>
                            <span role="columnheader">Amount</span>
                            <span role="columnheader">Status</span>
                            <span role="columnheader" />
                        </div>
                        {invoices.map((invoice) => (
                            <div
                                key={invoice.id}
                                role="row"
                                className={`${columns} min-h-13 border-b border-border last:border-b-0 hover:bg-subtle`}
                            >
                                <span role="cell" className="font-mono text-xs">
                                    {invoice.number}
                                </span>
                                <span
                                    role="cell"
                                    className="text-[12.5px] text-muted-foreground"
                                >
                                    {formatDate(invoice.date)}
                                </span>
                                <span
                                    role="cell"
                                    className="text-[12.5px] tabular-nums"
                                >
                                    {invoice.seats ?? "—"}
                                </span>
                                <span
                                    role="cell"
                                    className="text-[12.5px] font-semibold tabular-nums"
                                >
                                    {formatUsd(invoice.amount)}
                                </span>
                                <span role="cell">
                                    <span
                                        className={cn(
                                            "inline-flex h-5 items-center gap-1.25 rounded-full border px-1.75 text-[11px] font-medium capitalize",
                                            statusStyles[invoice.status] ??
                                                "border-border bg-muted text-foreground-secondary",
                                        )}
                                    >
                                        <span className="size-1.5 rounded-full bg-current" />
                                        {invoice.status}
                                    </span>
                                </span>
                                <span role="cell">
                                    {invoice.pdf && (
                                        <Button
                                            asChild
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label="Download PDF"
                                        >
                                            <a
                                                href={invoice.pdf}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <DownloadIcon />
                                            </a>
                                        </Button>
                                    )}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
