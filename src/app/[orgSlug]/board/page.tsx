import { BoardHeader } from "@/components/board/board-header";
import { BoardView } from "@/components/board/board-view";
import { NewTaskButton } from "@/components/board/new-task-button";
import { StatusEditor } from "@/components/board/status-editor";
import { TaskDrawer } from "@/components/drawer/task-drawer";
import { EmptyState } from "@/components/empty-state";
import { getBoard } from "@/lib/board";
import {
    getMembership,
    getOrganizationMembers,
    getOrganizationOwner,
    roleLabels,
} from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { parseStatus } from "@/lib/status";
import { getTaskDetail, getTaskHistory } from "@/lib/tasks";
import { KanbanIcon } from "lucide-react";
import { redirect } from "next/navigation";
import React from "react";

const BoardPage = async ({
    params,
    searchParams,
}: PageProps<"/[orgSlug]/board">) => {
    const { orgSlug } = await params;
    const query = await searchParams;
    const project = query.project;
    const { organization, role } = await getMembership(orgSlug);
    const organizationOwner = await getOrganizationOwner(organization.id);
    const canCreate = can(role, { task: ["create"] });
    const { user } = await requireSession();
    const board = await getBoard(
        organization.id,
        typeof project === "string" ? project : undefined,
    );

    if (!board) {
        return (
            <EmptyState
                icon={<KanbanIcon />}
                title="No Board To Show"
                body={`${organization.name} Has No Projects Yet. Create One To Get A Board.`}
                className="h-full justify-center"
            />
        );
    }

    if (project !== board.project.id) {
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(query)) {
            if (typeof value === "string" && key !== "project") {
                params.set(key, value);
            }
        }
        params.set("project", board.project.id);
        redirect(`/${orgSlug}/board?${params.toString()}`);
    }

    const taskKey = typeof query.task === "string" ? query.task : "";
    const task = taskKey
        ? await getTaskDetail(organization.id, organization.taskPrefix, taskKey)
        : null;

    const members = task ? await getOrganizationMembers(organization.id) : [];
    const history = task ? await getTaskHistory(task.id) : [];

    const counts: Record<string, number> = {};
    for (const task of board.tasks) {
        counts[task.statusKey] = (counts[task.statusKey] ?? 0) + 1;
    }

    return (
        <div className="flex h-full flex-col">
            <BoardView
                header={
                    <BoardHeader
                        board={board}
                        actions={
                            <>
                                <StatusEditor
                                    orgSlug={orgSlug}
                                    projectId={board.project.id}
                                    statuses={board.statuses}
                                    counts={counts}
                                    allowed={can(role, {
                                        board: ["customize"],
                                    })}
                                    organizationName={organization.name}
                                    roleLabel={roleLabels[role]}
                                    owner={organizationOwner}
                                />
                                <NewTaskButton
                                    orgSlug={orgSlug}
                                    projectId={board.project.id}
                                    statuses={board.statuses}
                                    allowed={canCreate}
                                    organizationName={organization.name}
                                    roleLabel={roleLabels[role]}
                                    owner={organizationOwner}
                                />
                            </>
                        }
                    />
                }
                board={board}
                taskPrefix={organization.taskPrefix}
                currentUserId={user.id}
                initialMine={query.mine === "1"}
                orgSlug={orgSlug}
                canCreate={canCreate}
            />
            <TaskDrawer
                task={task}
                taskKey={taskKey.toUpperCase()}
                orgSlug={orgSlug}
                statuses={task ? parseStatus(task.project.statuses) : []}
                members={members}
                canEdit={can(role, { task: ["update"] })}
                canDelete={can(role, { task: ["delete"] })}
                history={history}
                ownerName={board.project.owner.name}
            />
        </div>
    );
};

export default BoardPage;
