import { CheckIcon, MinusIcon } from "lucide-react";
import { RoleBadge } from "../role-badge";
import { roleLabels } from "@/lib/organizations";
import { can, type PermissionRequest } from "@/lib/permissions";
import { cn } from "@/lib/utils";

const rows: { label: string; request: PermissionRequest | null }[] = [
    { label: "View Projects And Tasks", request: null },
    { label: "Move Tasks And Comment", request: null },
    { label: "Create And Edit Tasks", request: { task: ["create", "update"] } },
    { label: "Customize Board Statuses", request: { board: ["customize"] } },
    { label: "Create Projects", request: { project: ["create"] } },
    { label: "Invite Members", request: { invitation: ["create"] } },
    { label: "Remove Members", request: { member: ["delete"] } },
    { label: "View Audit Log", request: { auditLog: ["read"] } },
    { label: "Change Roles", request: { member: ["update"] } },
    { label: "Archive Projects", request: { project: ["archive"] } },
    { label: "Manage Billing And Seats", request: { billing: ["manage"] } },
    { label: "Delete Organization", request: { organization: ["delete"] } },
];

const roles = ["owner", "manager", "member"];

const cell = "flex items-center border-b border-border px-3 py-[9px]";

export function RolePermissions({ currentRole }: { currentRole: string }) {
    return (
        <section className="rounded-lg border border-border bg-card shadow-xs">
            <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <div>
                    <div className="font-semibold">Role permissions</div>
                    <div className="text-xs text-muted-foreground">
                        Enforced On The Server By requirePermission() In Every
                        Server Action
                    </div>
                </div>
                <span className="inline-flex h-5 items-center rounded-sm border border-border bg-muted px-1.75 text-[11px] font-semibold text-foreground-secondary">
                    You: {roleLabels[currentRole]}
                </span>
            </div>
            <div className="overflow-x-auto">
                <div className="grid min-w-135 grid-cols-[minmax(200px,1fr)_repeat(3,110px)] text-xs">
                    <div className={cn(cell, "bg-subtle font-semibold")}>
                        Permission
                    </div>
                    {roles.map((role) => (
                        <div
                            key={role}
                            className={cn(
                                cell,
                                "justify-center bg-subtle",
                                role === currentRole && "bg-primary-soft",
                            )}
                        >
                            <RoleBadge role={role} />
                        </div>
                    ))}
                    {rows.map((row) => (
                        <PermissionRow
                            key={row.label}
                            label={row.label}
                            request={row.request}
                            currentRole={currentRole}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

type PermissionRowProps = {
    label: string;
    request: PermissionRequest | null;
    currentRole: string;
};

function PermissionRow({ label, request, currentRole }: PermissionRowProps) {
    return (
        <>
            <div className={cell}>{label}</div>
            {roles.map((role) => {
                const allowed = request === null || can(role, request);
                return (
                    <div
                        key={role}
                        className={cn(
                            cell,
                            "justify-center",
                            role === currentRole && "bg-primary-soft",
                        )}
                    >
                        {allowed ? (
                            <CheckIcon
                                className="size-4 text-success-text"
                                role="img"
                                aria-label="Allowed"
                            />
                        ) : (
                            <MinusIcon
                                className="size-4 text-input"
                                role="img"
                                aria-label="Not Allowed"
                            />
                        )}
                    </div>
                );
            })}
        </>
    );
}
