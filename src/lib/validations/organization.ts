import { z } from "zod";

import { templateKeys } from "../templates";

const storageEndpoint = process.env.NEON_STORAGE_PUBLIC_URL!;

export const uploadedImageUrl = z.url({ protocol: /^https$/ }).refine((url) => {
    const uploadedUrl = new URL(url);
    const storageUrl = new URL(storageEndpoint);

    return uploadedUrl.origin === storageUrl.origin;
}, "Upload The Image Again.");

export const createOrganizationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Use At Least 2 Characters")
        .max(50, "Use At Most 50 Characters"),
    logo: z.union([z.literal(""), uploadedImageUrl]),
    template: z.enum(templateKeys),
});
