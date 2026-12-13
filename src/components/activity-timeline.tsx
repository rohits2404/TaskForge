import { UserAvatar } from "./user-avatar";
import { timeAgo } from "@/lib/format";

export type TimelineItem = {
    id: string;
    actor: { name: string; color: string | null; image: string | null };
    verb: string;
    target: string;
    detail: string;
    createdAt: Date;
};

export function ActivityTimeline({ items }: { items: TimelineItem[] }) {
    if (items.length === 0) {
        return (
            <p className="px-2 py-7 text-center text-muted-foreground">
                Task Moves, Comments And Role Changes From Your Team Show Up
                Here.
            </p>
        );
    }

    return (
        <ol>
            {items.map((item) => (
                <li key={item.id} className="flex gap-2.5 py-2">
                    <UserAvatar
                        name={item.actor.name}
                        image={item.actor.image}
                        color={item.actor.color}
                    />
                    <div className="min-w-0 grow">
                        <div className="leading-[1.45] text-foreground-secondary">
                            <b className="font-semibold text-foreground">
                                {item.actor.name}
                            </b>{" "}
                            {item.verb}{" "}
                            <span className="font-mono text-foreground">
                                {item.target}
                            </span>
                            {item.detail && ` ${item.detail}`}
                        </div>
                        <div className="mt-px text-[11px] text-muted-foreground">
                            {timeAgo(item.createdAt)}
                        </div>
                    </div>
                </li>
            ))}
        </ol>
    );
}
