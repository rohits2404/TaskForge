import { z } from "zod";

export const cancelReasonSchema = z.enum([
    "too_expensive",
    "missing_features",
    "switched_service",
    "unused",
    "other",
]);

export const cancelReasons = [
    { value: "too_expensive", label: "Too Expensive For Our Team Size" },
    { value: "missing_features", label: "Missing Features We Need" },
    { value: "switched_service", label: "Switching To Another Tool" },
    { value: "unused", label: "Client Project Ended" },
    { value: "other", label: "Other" },
];
