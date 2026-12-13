"use client";

import { useActionState, useState } from "react";
import { MentionTextarea } from "@/components/drawer/mention-textarea";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { timeAgo } from "@/lib/format";
import type { TaskDetail } from "@/lib/tasks";
import { addComment, CommentState } from "@/lib/actions/board";

function escapeRegex(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function CommentBody({ body, names }: { body: string; names: string[] }) {
    if (names.length === 0) return body;
    const mention = new RegExp(
        `(@(?:${names.map(escapeRegex).join("|")}))`,
        "g",
    );
    return body.split(mention).map((part, index) =>
        part.startsWith("@") && names.includes(part.slice(1)) ? (
            <span key={index} className="font-medium text-primary-text">
                {part}
            </span>
        ) : (
            part
        ),
    );
}

type TaskCommentsProps = {
    orgSlug: string;
    task: TaskDetail;
    members: { id: string; name: string; color: string | null }[];
};

export function TaskComments({ orgSlug, task, members }: TaskCommentsProps) {
    const [text, setText] = useState("");
    const [state, formAction, pending] = useActionState(
        async (previousState: CommentState, formData: FormData) => {
            const result = await addComment(
                orgSlug,
                task.id,
                previousState,
                formData,
            );
            if (result.success) setText("");
            return result;
        },
        {},
    );
    const comments = task.activities;

    return (
        <>
            <h3 className="mt-5.5 mb-2.5 flex items-center gap-1.5 font-semibold">
                Comments
                <span className="font-medium text-muted-foreground">
                    {comments.length}
                </span>
            </h3>
            {comments.map((comment) => (
                <div key={comment.id} className="flex gap-2.5 py-2.5">
                    <UserAvatar
                        name={comment.actor.name}
                        image={comment.actor.image}
                        color={comment.actor.color}
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold">
                                {comment.actor.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                {timeAgo(comment.createdAt)}
                            </span>
                        </div>
                        <p className="mt-0.5 leading-normal whitespace-pre-line text-foreground-secondary">
                            <CommentBody
                                body={comment.body}
                                names={members.map((member) => member.name)}
                            />
                        </p>
                    </div>
                </div>
            ))}
            {comments.length === 0 && (
                <p className="pt-1 pb-2 text-xs text-muted-foreground">
                    No Comments Yet.
                </p>
            )}
            <form
                action={formAction}
                className="mt-1.5 flex flex-col gap-2 rounded-lg border border-border p-2"
            >
                <MentionTextarea
                    name="body"
                    value={text}
                    onChange={setText}
                    members={members}
                    placeholder="Leave a Comment… Use @ To Mention"
                    label="Comment"
                    className="min-h-14 resize-y p-1 leading-normal outline-none placeholder:text-muted-foreground"
                />
                <div className="flex items-center gap-2">
                    <span className="text-[11px] text-muted-foreground">
                        {state.error ?? "Stored As An Activity Row"}
                    </span>
                    <span className="grow" />
                    <Button
                        type="submit"
                        size="sm"
                        disabled={pending || text.trim() === ""}
                        className="hover:bg-primary-hover"
                    >
                        {pending ? "Posting…" : "Comment"}
                    </Button>
                </div>
            </form>
        </>
    );
}
