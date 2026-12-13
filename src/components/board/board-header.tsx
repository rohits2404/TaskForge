import { ProjectStatusBadge } from "../project-status-badge";
import { UserAvatar } from "../user-avatar";
import type { Board } from "@/lib/board";

type BoardHeaderProps = {
    board: Board;
    actions?: React.ReactNode;
};

export function BoardHeader({ board, actions }: BoardHeaderProps) {
    const { project, tasks, people } = board;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className="inline-flex size-6.5 shrink-0 items-center justify-center rounded-[7px] text-xs font-bold text-white"
                    style={{ backgroundColor: project.color }}
                >
                    {project.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <h1 className="truncate text-xl leading-tight font-semibold tracking-[-0.015em]">
                            {project.name}
                        </h1>
                        <ProjectStatusBadge status={project.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {project.client} · {tasks.length} Tasks · Owner{" "}
                        {project.owner.name}
                    </p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="flex">
                    {people.slice(0, 5).map((person) => (
                        <UserAvatar
                            key={person.id}
                            name={person.name}
                            color={person.color}
                            className="-ml-1.5 ring-2 ring-background first:ml-0"
                        />
                    ))}
                </div>
                {actions}
            </div>
        </div>
    );
}
