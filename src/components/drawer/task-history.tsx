import { timeAgo } from "@/lib/format";
import type { TaskDetail, TaskHistoryItem } from "@/lib/tasks";

type TaskHistoryProps = {
    task: TaskDetail;
    history: TaskHistoryItem[];
    ownerName: string;
};

export function TaskHistory({ task, history, ownerName }: TaskHistoryProps) {
    const hasCreated = history.some((item) => item.type === "CREATED");

    return (
        <>
            <h3 className="mt-5.5 mb-2.5 font-semibold">Activity</h3>
            <ol className="flex flex-col">
                {history.map((item) => (
                    <HistoryRow
                        key={item.id}
                        who={item.actor.name}
                        text={`${item.verb} ${item.target} ${item.detail}`.trim()}
                        time={timeAgo(item.createdAt)}
                    />
                ))}
                {!hasCreated && (
                    <HistoryRow
                        who={ownerName}
                        text="created the task"
                        time={timeAgo(task.createdAt)}
                    />
                )}
            </ol>
        </>
    );
}

function HistoryRow({
    who,
    text,
    time,
}: {
    who: string;
    text: string;
    time: string;
}) {
    return (
        <li className="relative ml-2.25 flex items-center gap-2 border-l border-border py-1.5 pl-3.5 text-xs text-foreground-secondary before:absolute before:-left-1 before:size-1.75 before:rounded-full before:bg-input before:shadow-[0_0_0_3px_var(--color-card)]">
            <b className="font-semibold text-foreground">{who}</b>
            <span>{text}</span>
            <span className="text-muted-foreground">· {time}</span>
        </li>
    );
}
