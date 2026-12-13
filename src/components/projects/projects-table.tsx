import { formatShortDate, timeAgo } from "@/lib/format";
import { ProjectRow } from "@/lib/projects";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ProjectStatusBadge } from "../project-status-badge";
import { UserAvatar } from "../user-avatar";
import { Progress } from "../ui/progress";
import { EditProjectDialog } from "./edit-project-dialog";
import { ArchiveButton } from "./archive-button";

const columns =
    "grid grid-cols-[minmax(240px,2.4fr)_110px_minmax(150px,1fr)_minmax(150px,1fr)_64px_72px_84px] items-center gap-3 px-4";

type ProjectsTableProps = {
    orgSlug: string;
    projects: ProjectRow[];
    canEdit: boolean;
    canArchive: boolean;
};

export function ProjectsTable({
    orgSlug,
    projects,
    canEdit,
    canArchive,
}: ProjectsTableProps) {
    return (
        <div className="overflow-x-auto">
            <div role="table" aria-label="Projects" className="min-w-205">
                <div
                    role="row"
                    className={`${columns} min-h-9 border-b border-border bg-subtle text-xs font-medium text-muted-foreground`}
                >
                    <span role="columnheader">Project</span>
                    <span role="columnheader">Status</span>
                    <span role="columnheader">Owner</span>
                    <span role="columnheader">Progress</span>
                    <span role="columnheader">Tasks</span>
                    <span role="columnheader">Due</span>
                    <span role="columnheader" />
                </div>
                {projects.map((project) => (
                    <div
                        key={project.id}
                        role="row"
                        className={`${columns} min-h-13 border-b border-border last:border-b-0`}
                    >
                        <div
                            role="cell"
                            className="flex min-w-0 items-center gap-3"
                        >
                            <span
                                className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-bold text-white"
                                style={{ backgroundColor: project.color }}
                            >
                                {project.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                                <Link
                                    href={`/${orgSlug}/board?project=${project.id}`}
                                    className={cn(
                                        "block truncate font-medium hover:text-primary",
                                        project.status === "ARCHIVED" &&
                                            "text-muted-foreground",
                                    )}
                                >
                                    {project.name}
                                </Link>
                                <div className="truncate text-[11px] text-muted-foreground">
                                    {project.client} · Updated{" "}
                                    {timeAgo(project.updatedAt)}
                                </div>
                            </div>
                        </div>
                        <span role="cell">
                            <ProjectStatusBadge status={project.status} />
                        </span>
                        <div
                            role="cell"
                            className="flex min-w-0 items-center gap-2"
                        >
                            <UserAvatar
                                name={project.owner.name}
                                color={project.owner.color}
                                size="xs"
                            />
                            <span className="truncate text-xs">
                                {project.owner.name}
                            </span>
                        </div>
                        <div role="cell" className="flex items-center gap-2">
                            <Progress
                                value={project.progress}
                                className="h-1.5 bg-border"
                            />
                            <span className="w-7.5 text-[11px] text-muted-foreground tabular-nums">
                                {project.progress}%
                            </span>
                        </div>
                        <span role="cell" className="text-xs tabular-nums">
                            {project.doneTasks}/{project.totalTasks}
                        </span>
                        <span
                            role="cell"
                            className="text-xs text-muted-foreground"
                        >
                            {project.dueDate
                                ? formatShortDate(project.dueDate)
                                : "—"}
                        </span>
                        <span role="cell" className="flex justify-end gap-1">
                            {canEdit && project.status !== "ARCHIVED" && (
                                <EditProjectDialog
                                    orgSlug={orgSlug}
                                    project={project}
                                />
                            )}
                            {canArchive && (
                                <ArchiveButton
                                    orgSlug={orgSlug}
                                    projectId={project.id}
                                    projectName={project.name}
                                    archived={project.status === "ARCHIVED"}
                                />
                            )}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
