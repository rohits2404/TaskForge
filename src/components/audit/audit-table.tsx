import { ChevronRightIcon } from "lucide-react";
import { UserAvatar } from "../user-avatar";
import { auditCategoryLabels, parseChanges, type AuditRow } from "@/lib/audit";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const columns =
    "grid grid-cols-[16px_112px_minmax(150px,1fr)_minmax(300px,2.6fr)_96px_104px] items-center gap-3 px-4";

function isDangerous(action: string) {
    return /deleted|removed|failed|revoked/.test(action);
}

export function AuditTable({ events }: { events: AuditRow[] }) {
    return (
        <div className="overflow-x-auto">
            <div className="min-w-230">
                <div
                    className={`${columns} min-h-9 border-b border-border bg-subtle text-xs font-medium text-muted-foreground`}
                >
                    <span />
                    <span>Time</span>
                    <span>Actor</span>
                    <span>Event</span>
                    <span>Category</span>
                    <span>IP Address</span>
                </div>
                {events.map((event) => (
                    <details
                        key={event.id}
                        className="group border-b border-border"
                    >
                        <summary
                            className={`${columns} min-h-12.75 cursor-pointer list-none group-open:bg-subtle hover:bg-subtle [&::-webkit-details-marker]:hidden`}
                        >
                            <ChevronRightIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
                            <span className="text-[12.5px] text-muted-foreground tabular-nums">
                                {formatDateTime(event.createdAt)}
                            </span>
                            <span className="flex min-w-0 items-center gap-2">
                                <UserAvatar
                                    name={
                                        event.actor ? event.actorName : "System"
                                    }
                                    image={event.actor?.image}
                                    color={
                                        event.actor
                                            ? event.actor.color
                                            : "#52525B"
                                    }
                                    size="xs"
                                />
                                <span className="truncate text-[12.5px] font-semibold">
                                    {event.actorName}
                                </span>
                            </span>
                            <span className="block min-w-0 py-1.5">
                                <span
                                    className={cn(
                                        "block font-mono text-[11px]",
                                        isDangerous(event.action) &&
                                            "text-destructive-text",
                                    )}
                                >
                                    {event.action}
                                </span>
                                <span className="block truncate text-[12.5px]">
                                    {event.description}
                                </span>
                            </span>
                            <span>
                                <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted px-1.75 text-[11px] font-medium text-foreground-secondary">
                                    {auditCategoryLabels[event.category]}
                                </span>
                            </span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                                {event.ipAddress ?? "—"}
                            </span>
                        </summary>
                        <AuditDetail event={event} />
                    </details>
                ))}
            </div>
        </div>
    );
}

function AuditDetail({ event }: { event: AuditRow }) {
    return (
        <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 bg-subtle pt-1 pr-4 pb-4 pl-11">
            <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className="grid grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b border-border bg-subtle px-3 py-2 text-xs font-medium text-muted-foreground">
                    <span>Field</span>
                    <span>Before</span>
                    <span>After</span>
                </div>
                {parseChanges(event).map((change) => (
                    <div
                        key={change.field}
                        className="grid grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 border-b border-border px-3 py-2 text-xs last:border-b-0"
                    >
                        <span className="text-muted-foreground">
                            {change.field}
                        </span>
                        <span className="text-destructive-text line-through decoration-destructive-border">
                            {change.before}
                        </span>
                        <span className="font-medium text-success-text">
                            {change.after}
                        </span>
                    </div>
                ))}
            </div>
            <dl className="grid grid-cols-[96px_minmax(0,1fr)] content-start gap-x-3 gap-y-1.75 rounded-lg border border-border bg-card p-3 text-xs">
                <dt className="text-muted-foreground">Actor Role</dt>
                <dd className="font-mono text-[11.5px] break-all">
                    {event.actorRole}
                </dd>
                <dt className="text-muted-foreground">Request ID</dt>
                <dd className="font-mono text-[11.5px] break-all">
                    {event.requestId}
                </dd>
                <dt className="text-muted-foreground">User Agent</dt>
                <dd className="font-mono text-[11.5px] break-all">
                    {event.userAgent ?? "—"}
                </dd>
                <dt className="text-muted-foreground">Logged at</dt>
                <dd className="font-mono text-[11.5px] break-all">
                    {event.createdAt.toISOString()}
                </dd>
            </dl>
        </div>
    );
}
