"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { UserAvatar } from "../user-avatar";
import { cn } from "@/lib/utils";

type Member = { id: string; name: string; color: string | null };

type MentionTextareaProps = {
    name: string;
    value: string;
    onChange: (value: string) => void;
    members: Member[];
    placeholder?: string;
    label: string;
    className?: string;
};

const listWidth = 256;

function caretPosition(element: HTMLTextAreaElement, index: number) {
    const style = window.getComputedStyle(element);
    const mirror = document.createElement("div");
    mirror.style.position = "absolute";
    mirror.style.visibility = "hidden";
    mirror.style.whiteSpace = "pre-wrap";
    mirror.style.overflowWrap = "break-word";
    mirror.style.boxSizing = style.boxSizing;
    mirror.style.width = style.width;
    mirror.style.padding = style.padding;
    mirror.style.border = style.border;
    mirror.style.font = style.font;
    mirror.style.letterSpacing = style.letterSpacing;
    mirror.style.lineHeight = style.lineHeight;
    mirror.textContent = element.value.slice(0, index);
    const marker = document.createElement("span");
    marker.textContent = "@";
    mirror.append(marker);
    document.body.append(mirror);
    const top = marker.offsetTop + marker.offsetHeight - element.scrollTop;
    const left = Math.min(marker.offsetLeft, element.clientWidth - listWidth);
    mirror.remove();
    return { top, left: Math.max(left, 0) };
}

function queryAt(text: string, caret: number) {
    const match = text.slice(0, caret).match(/(?:^|\s)@([^\s@]*)$/);
    return match ? match[1] : null;
}

export function MentionTextarea({
    name,
    value,
    onChange,
    members,
    placeholder,
    label,
    className,
}: MentionTextareaProps) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const [query, setQuery] = useState<string | null>(null);
    const [active, setActive] = useState(0);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const caretAfterPick = useRef<number | null>(null);

    useLayoutEffect(() => {
        const element = textarea.current;
        if (element && caretAfterPick.current !== null) {
            element.setSelectionRange(
                caretAfterPick.current,
                caretAfterPick.current,
            );
            caretAfterPick.current = null;
        }
    });

    const search = (query ?? "").toLowerCase();
    const matches =
        query === null
            ? []
            : members
                  .filter((member) =>
                      member.name
                          .toLowerCase()
                          .split(" ")
                          .some((word) => word.startsWith(search)),
                  )
                  .slice(0, 6);

    function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
        const element = event.target;
        const nextQuery = queryAt(element.value, element.selectionStart);
        onChange(element.value);
        setQuery(nextQuery);
        setActive(0);
        if (nextQuery !== null) {
            const at = element.selectionStart - nextQuery.length - 1;
            setPosition(caretPosition(element, at));
        }
    }

    function pick(member: Member) {
        const element = textarea.current;
        if (!element || query === null) return;
        const caret = element.selectionStart;
        const start = caret - query.length - 1;
        const mention = `@${member.name} `;
        onChange(value.slice(0, start) + mention + value.slice(caret));
        setQuery(null);
        caretAfterPick.current = start + mention.length;
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (matches.length === 0) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((active + 1) % matches.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((active - 1 + matches.length) % matches.length);
        } else if (event.key === "Enter" || event.key === "Tab") {
            event.preventDefault();
            pick(matches[active]);
        } else if (event.key === "Escape") {
            event.preventDefault();
            setQuery(null);
        }
    }

    return (
        <div className="relative">
            <textarea
                ref={textarea}
                name={name}
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={() => setQuery(null)}
                placeholder={placeholder}
                aria-label={label}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={matches.length > 0}
                aria-controls="mention-list"
                aria-activedescendant={
                    matches.length > 0
                        ? `mention-${matches[active].id}`
                        : undefined
                }
                className={cn("w-full", className)}
            />
            {matches.length > 0 && (
                <ul
                    id="mention-list"
                    role="listbox"
                    aria-label="Mention someone"
                    style={{ top: position.top + 4, left: position.left }}
                    className="absolute z-10 w-64 rounded-md border border-border bg-popover p-1 shadow-md"
                >
                    {matches.map((member, index) => (
                        <li
                            key={member.id}
                            id={`mention-${member.id}`}
                            role="option"
                            aria-selected={index === active}
                            onMouseDown={(event) => {
                                event.preventDefault();
                                pick(member);
                            }}
                            onMouseEnter={() => setActive(index)}
                            className={cn(
                                "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-[13px]",
                                index === active && "bg-muted",
                            )}
                        >
                            <UserAvatar
                                name={member.name}
                                color={member.color}
                                size="xs"
                            />
                            {member.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
