import { z } from "zod";

export const roleSchema = z.enum(["owner", "manager", "member"]);

export const inviteSchema = z.object({
    email: z.email("Enter a Valid Email Address"),
    role: z.enum(["member", "manager"]),
});
