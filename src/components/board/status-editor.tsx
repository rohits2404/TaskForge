"use client";

import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    Columns3Icon,
    GripVerticalIcon,
    PlusIcon,
    Trash2Icon,
} from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { GatedButton } from "@/components/gated-button";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { slugify } from "@/lib/slug";
import type { BoardStatus } from "@/lib/status";
import { saveStatuses } from "@/lib/actions/board";

const palette = [
    "#A1A1AA",
    "#2563EB",
    "#9333EA",
    "#16A34A",
    "#EA580C",
    "#DB2777",
    "#0891B2",
    "#CA8A04",
];

type StatusRowProps = {
    status: BoardStatus;
    count: number;
    onRename: (name: string) => void;
    onRecolor: () => void;
    onDelete: () => void;
};

function StatusRow({
    status,
    count,
    onRename,
    onRecolor,
    onDelete,
}: StatusRowProps) {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id: status.key });

    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className="flex items-center gap-2 bg-card px-3 py-1.5"
        >
            <button
                type="button"
                aria-label={`Reorder ${status.name}`}
                className="cursor-grab touch-none text-muted-foreground"
                {...attributes}
                {...listeners}
            >
                <GripVerticalIcon className="size-3.5" />
            </button>
            <button
                type="button"
                onClick={onRecolor}
                aria-label="Change color"
                className="size-5 shrink-0 rounded-[5px] border-2 border-card shadow-[0_0_0_1px_var(--color-input)]"
                style={{ backgroundColor: status.color }}
            />
            <input
                defaultValue={status.name}
                aria-label="Status name"
                onBlur={(event) => {
                    if (event.target.value.trim() !== status.name) {
                        onRename(event.target.value.trim());
                    }
                }}
                onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                }}
                className="h-7.5 min-w-0 grow rounded-md border border-border px-2.25 text-[12.5px] shadow-xs outline-none focus:border-primary"
            />
            <span className="w-5.5 text-right text-[11px] text-muted-foreground tabular-nums">
                {count}
            </span>
            <Button
                variant="ghost"
                size="icon-sm"
                disabled={count > 0}
                title={
                    count > 0
                        ? `Move its ${count} Tasks First`
                        : "Delete Status"
                }
                aria-label="Delete status"
                onClick={onDelete}
            >
                <Trash2Icon />
            </Button>
        </div>
    );
}

type StatusEditorProps = {
    orgSlug: string;
    projectId: string;
    statuses: BoardStatus[];
    counts: Record<string, number>;
    allowed: boolean;
    organizationName: string;
    roleLabel: string;
    owner: { name: string; email: string } | null;
};

export function StatusEditor({
    orgSlug,
    projectId,
    statuses,
    counts,
    allowed,
    organizationName,
    roleLabel,
    owner,
}: StatusEditorProps) {
    const [list, setList] = useState(statuses);
    const [serverList, setServerList] = useState(statuses);
    const [newName, setNewName] = useState("");
    const [, startTransition] = useTransition();
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    if (statuses !== serverList) {
        setServerList(statuses);
        setList(statuses);
    }

    if (!allowed) {
        return (
            <GatedButton
                allowed={false}
                requires="manager"
                icon={<Columns3Icon />}
                organizationName={organizationName}
                roleLabel={roleLabel}
                owner={owner}
                variant="outline"
                className="h-9 px-3.5"
            >
                Customize Status
            </GatedButton>
        );
    }

    function save(next: BoardStatus[]) {
        const previous = list;
        setList(next);
        startTransition(async () => {
            const result = await saveStatuses(orgSlug, projectId, next);
            if (result.error) {
                setList(previous);
                toast.error(result.error);
            }
        });
    }

    function update(key: string, changes: Partial<BoardStatus>) {
        save(
            list.map((status) =>
                status.key === key ? { ...status, ...changes } : status,
            ),
        );
    }

    function addStatus() {
        const name = newName.trim();
        if (!name) return;
        let key = slugify(name) || "status";
        while (list.some((status) => status.key === key)) {
            key = `${key}-2`;
        }
        save([
            ...list,
            { key, name, color: palette[list.length % palette.length] },
        ]);
        setNewName("");
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const from = list.findIndex((status) => status.key === active.id);
        const to = list.findIndex((status) => status.key === over.id);
        save(arrayMove(list, from, to));
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className="h-9 px-3.5">
                    <Columns3Icon />
                    Customize Status
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-90 p-0">
                <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                    <div>
                        <div className="font-semibold">Board statuses</div>
                        <div className="text-[11px] text-muted-foreground">
                            Saved On This Project · Order = Column Order
                        </div>
                    </div>
                </div>
                <div className="py-1.5">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={list.map((status) => status.key)}
                            strategy={verticalListSortingStrategy}
                        >
                            {list.map((status) => (
                                <StatusRow
                                    key={status.key}
                                    status={status}
                                    count={counts[status.key] ?? 0}
                                    onRename={(name) =>
                                        update(status.key, { name })
                                    }
                                    onRecolor={() => {
                                        const index = palette.indexOf(
                                            status.color,
                                        );
                                        update(status.key, {
                                            color: palette[
                                                (index + 1) % palette.length
                                            ],
                                        });
                                    }}
                                    onDelete={() =>
                                        save(
                                            list.filter(
                                                (item) =>
                                                    item.key !== status.key,
                                            ),
                                        )
                                    }
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        addStatus();
                    }}
                    className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3"
                >
                    <input
                        value={newName}
                        onChange={(event) => setNewName(event.target.value)}
                        placeholder="New Status, e.g. QA"
                        aria-label="New status name"
                        className="h-7.5 min-w-0 grow rounded-md border border-border bg-card px-2.25 text-[12.5px] shadow-xs outline-none focus:border-primary"
                    />
                    <Button
                        type="submit"
                        size="sm"
                        className="hover:bg-primary-hover"
                    >
                        <PlusIcon />
                        Add
                    </Button>
                </form>
            </PopoverContent>
        </Popover>
    );
}
