import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/organization/access";

const statement = {
    ...defaultStatements,
    project: ["create", "update", "archive"],
    task: ["create", "update", "delete"],
    board: ["customize"],
    auditLog: ["read"],
    billing: ["manage"],
} as const;

export const ac = createAccessControl(statement);

export const owner = ac.newRole({
    organization: ["update", "delete"],
    member: ["create", "update", "delete"],
    invitation: ["create", "cancel"],
    project: ["create", "update", "archive"],
    task: ["create", "update", "delete"],
    board: ["customize"],
    auditLog: ["read"],
    billing: ["manage"],
});

export const manager = ac.newRole({
    member: ["create", "delete"],
    invitation: ["create", "cancel"],
    project: ["create", "update"],
    task: ["create", "update", "delete"],
    board: ["customize"],
    auditLog: ["read"],
});

export const member = ac.newRole({});

const roles = { owner, manager, member };

export type PermissionRequest = Parameters<typeof owner.authorize>[0];

export function can(role: string, request: PermissionRequest) {
    const definition =
        role === "owner" || role === "manager" ? roles[role] : roles.member;
    return definition.authorize(request).success;
}
