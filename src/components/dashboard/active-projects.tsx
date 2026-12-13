import { getActiveProjects } from "@/lib/dashboard";
import { Panel } from "./panel";
import { Button } from "../ui/button";
import Link from "next/link";
import { ArrowRightIcon, FolderIcon } from "lucide-react";
import { formatShortDate } from "@/lib/format";
import { ProjectStatusBadge } from "../project-status-badge";
import { Progress } from "../ui/progress";
import { UserAvatar } from "../user-avatar";
import { EmptyState } from "../empty-state";

type ActiveProjectsProps = {
    orgSlug: string;
    projects: Awaited<ReturnType<typeof getActiveProjects>>;
};

export function ActiveProjects({ orgSlug, projects }: ActiveProjectsProps) {
    return (
        <Panel
            title="Active projects"
            action={
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-7.5 text-xs"
                >
                    <Link href={`/${orgSlug}/projects`}>
                        View All
                        <ArrowRightIcon />
                    </Link>
                </Button>
            }
        >
            {projects.map((project) => (
                <div
                    key={project.id}
                    className="flex min-h-13 items-center gap-2.5 border-b border-border px-4 py-2.5 last:border-b-0"
                >
                    <span
                        className="size-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: project.color }}
                    />
                    <div className="min-w-0 grow">
                        <Link
                            href={`/${orgSlug}/board?project=${project.id}`}
                            className="block truncate font-medium hover:text-primary"
                        >
                            {project.name}
                        </Link>
                        <div className="text-[11px] text-muted-foreground">
                            {project.client}
                            {project.dueDate &&
                                ` · Due ${formatShortDate(project.dueDate)}`}
                        </div>
                    </div>
                    <span className="max-[820px]:hidden">
                        <ProjectStatusBadge status={project.status} />
                    </span>
                    <div className="flex w-37.5 items-center gap-2 max-[820px]:hidden">
                        <Progress
                            value={project.progress}
                            className="h-1.5 bg-border"
                        />
                        <span className="w-7.5 text-right text-[11px] text-muted-foreground tabular-nums">
                            {project.progress}%
                        </span>
                    </div>
                    <UserAvatar
                        name={project.owner.name}
                        color={project.owner.color}
                    />
                </div>
            ))}
            {projects.length === 0 && (
                <EmptyState
                    icon={<FolderIcon />}
                    title="No Projects Yet"
                    body="Create A Project For Each Client Or Product. Every Project Gets A Board With Its Own Status."
                />
            )}
        </Panel>
    );
}
