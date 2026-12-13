"use client";

import { uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { Button } from "./ui/button";
import { UploadIcon } from "lucide-react";

type ImageUploadProps = {
    name: string;
    fallback: string;
    defaultUrl?: string;
    variant?: "logo" | "avatar";
    color?: string | null;
    buttonLabel?: string;
    compact?: boolean;
    removable?: boolean;
    hint?: string;
    disabled?: boolean;
    className?: string;
    children?: React.ReactNode;
};

export function ImageUpload({
    name,
    fallback,
    defaultUrl = "",
    variant = "logo",
    color,
    buttonLabel,
    compact = false,
    removable = false,
    hint,
    disabled = false,
    className,
    children,
}: ImageUploadProps) {
    const isAvatar = variant === "avatar";
    const small = isAvatar || compact;
    const label = buttonLabel ?? (isAvatar ? "Change Photo" : "Upload");
    const fileInput = useRef<HTMLInputElement>(null);
    const [url, setUrl] = useState(defaultUrl);
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        startTransition(async () => {
            const result = await uploadImage(formData);
            if (result.url) {
                setUrl(result.url);
                setError("");
            } else {
                setError(result.error ?? "Upload Failed. Try Again.");
            }
        });
    }

    return (
        <div className="flex flex-col gap-2">
            <div className={cn("flex items-center gap-3", className)}>
                {url ? (
                    <Image
                        src={url}
                        alt=""
                        width={56}
                        height={56}
                        unoptimized
                        className={cn(
                            "shrink-0 object-cover",
                            isAvatar
                                ? "size-6 rounded-full"
                                : "size-14 rounded-xl",
                        )}
                    />
                ) : (
                    <span
                        className={cn(
                            "inline-flex shrink-0 items-center justify-center bg-primary font-bold text-white",
                            isAvatar
                                ? "size-6 rounded-full text-[10px]"
                                : "size-14 rounded-xl text-[22px]",
                        )}
                        style={{ backgroundColor: color ?? undefined }}
                    >
                        {fallback}
                    </span>
                )}
                {children && <div className="grow">{children}</div>}
                <Button
                    type="button"
                    variant="outline"
                    disabled={pending || disabled}
                    onClick={() => fileInput.current?.click()}
                    className={small ? "h-9" : "h-11 rounded-lg px-4.5 text-sm"}
                >
                    <UploadIcon />
                    {pending ? "Uploading…" : label}
                </Button>
                {removable && (
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={url === "" || disabled}
                        onClick={() => setUrl("")}
                        className="h-9"
                    >
                        Remove
                    </Button>
                )}
                {hint && (
                    <span className="text-xs text-muted-foreground">
                        {hint}
                    </span>
                )}
                <input
                    ref={fileInput}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    aria-label="Logo"
                    onChange={handleFileChange}
                    className="hidden"
                />
                <input type="hidden" name={name} value={url} />
                <span role="status" className="sr-only">
                    {url !== "" && url !== defaultUrl && !pending
                        ? "Image Uploaded"
                        : ""}
                </span>
            </div>
            {error && (
                <p role="alert" className="text-xs text-destructive-text">
                    {error}
                </p>
            )}
        </div>
    );
}
