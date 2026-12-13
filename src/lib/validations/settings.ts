import { z } from "zod";

import { uploadedImageUrl } from "./organization";

export const profileSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter Your Name")
        .max(80, "Use At Most 80 Characters"),
    image: z.union([z.literal(""), uploadedImageUrl]),
});

export const organizationSettingsSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Use At Least 2 Characters")
        .max(50, "Use At Most 50 Characters"),
    logo: z.union([z.literal(""), uploadedImageUrl]),
});
