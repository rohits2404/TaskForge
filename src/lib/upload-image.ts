"use server";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { s3 } from "./storage";
import { requireSession } from "./session";

const allowedTypes = ["image/png", "image/jpeg", "image/svg+xml"];

const maxBytes = 1024 * 1024;
const bucket = "public-assets";

export type UploadImageResult = {
    url?: string;
    error?: string;
};

export async function uploadImage(
    formData: FormData,
): Promise<UploadImageResult> {
    const session = await requireSession();

    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
        return { error: "Choose An Image To Upload." };
    }

    if (!allowedTypes.includes(file.type)) {
        return { error: "Use a PNG, JPG Or SVG Image." };
    }

    if (file.size > maxBytes) {
        return { error: "Images Can Be Up To 1 MB." };
    }

    const extension = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/svg+xml": "svg",
    }[file.type];

    const key = `uploads/${session.user.id}/${randomUUID()}.${extension}`;

    await s3.send(
        new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: Buffer.from(await file.arrayBuffer()),
            ContentType: file.type,
            CacheControl: "public, max-age=31536000, immutable",
        }),
    );

    const url = `${process.env.AWS_ENDPOINT_URL_S3}/${bucket}/${key}`;

    return { url };
}
