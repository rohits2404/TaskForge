import { z } from "zod";

export const signUpSchema = z.object({
    name: z.string().trim().min(1, "Enter Your Name"),
    email: z.email("Enter A Valid Email Address"),
    password: z.string().min(8, "Use At Least 8 Characters"),
});

export const logInSchema = z.object({
    email: z.email("Enter A Valid Email Address"),
    password: z.string().min(1, "Enter Your Password"),
});

export const magicLinkSchema = z.object({
    email: z.email("Enter A Valid Email Address"),
});

export const forgotPasswordSchema = z.object({
    email: z.email("Enter A Valid Email Address"),
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, "This Reset Link Is Invalid. Ask For A New One."),
    password: z.string().min(8, "Use At Least 8 Characters"),
});

export const acceptInviteSchema = z.object({
    password: z.string().min(8, "Use At Least 8 Characters"),
});
