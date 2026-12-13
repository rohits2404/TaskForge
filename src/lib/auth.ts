import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { organization } from "better-auth/plugins/organization";

import { db } from "./db";
import { sendEmail } from "./email";
import { ac, manager, member, owner } from "./permissions";

const avatarColors = [
    "#6D28D9",
    "#1D4ED8",
    "#BE185D",
    "#0E7490",
    "#B45309",
    "#15803D",
    "#9F1239",
    "#334155",
];

export const auth = betterAuth({
    appName: "TaskForge",
    database: prismaAdapter(db, { provider: "postgresql" }),
    user: {
        additionalFields: {
            color: {
                type: "string",
                required: false,
                input: false,
                defaultValue: () =>
                    avatarColors[
                        Math.floor(Math.random() * avatarColors.length)
                    ],
            },
        },
    },
    emailAndPassword: {
        enabled: true,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, url }) => {
            await sendEmail({
                to: user.email,
                subject: "Reset Your TaskForge Password",
                heading: "Reset Your Password",
                text: `Hi ${user.name},\n\nClick The Link Below To Choose a New Password. It Expires In 1 Hour.\n\n${url}\n\nIf You Didn't Ask To Reset Your Password, You Can Ignore This Email.`,
                action: { label: "Choose a New Password", url },
            });
        },
    },
    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID ?? "",
            clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
        },
    },
    databaseHooks: {
        user: {
            create: {
                after: async (user) => {
                    try {
                        await sendEmail({
                            to: user.email,
                            subject: "Welcome To TaskForge",
                            text: `Hi ${user.name},\n\nYour TaskForge Account Is Ready. Create An Organization, Invite Your Team And Start Planning Your First Project.\n\n${process.env.BETTER_AUTH_URL}\n\nThe TaskForge Team`,
                            action: {
                                label: "Open TaskForge",
                                url: `${process.env.BETTER_AUTH_URL}`,
                            },
                        });
                    } catch (error) {
                        console.error(error);
                    }
                },
            },
        },
    },
    plugins: [
        magicLink({
            disableSignUp: true,
            sendMagicLink: async ({ email, url }) => {
                await sendEmail({
                    to: email,
                    subject: "Your TaskForge Sign-In Link",
                    heading: "Sign In To TaskForge",
                    text: `Click The Link Below To Sign In To TaskForge. It Expires In 5 Minutes.\n\n${url}\n\nIf You Didn't Ask For This Link, You Can Ignore This Email.`,
                    action: { label: "Sign In", url },
                });
            },
        }),
        organization({
            ac,
            roles: { owner, manager, member },
            invitationExpiresIn: 60 * 60 * 24 * 7,
            cancelPendingInvitationsOnReInvite: true,
            sendInvitationEmail: async ({
                email,
                organization,
                inviter,
                invitation,
            }) => {
                const url = `${process.env.BETTER_AUTH_URL}/invite/${invitation.id}`;
                await sendEmail({
                    to: email,
                    subject: `${inviter.user.name} Invited You To ${organization.name} On TaskForge`,
                    heading: `Join ${organization.name} On TaskForge`,
                    text: `Hi,\n\n${inviter.user.name} Invited You To Join ${organization.name} On TaskForge.\n\nAccept The Invitation Here. The Link Expires In 7 Days.\n\n${url}\n\nIf You Weren't Expecting This, You Can Ignore This Email.`,
                    action: { label: "Accept Invitation", url },
                });
            },
            schema: {
                organization: {
                    additionalFields: {
                        color: {
                            type: "string",
                            required: false,
                            defaultValue: "#4F46E5",
                        },
                        taskPrefix: {
                            type: "string",
                            required: false,
                            defaultValue: "TF",
                        },
                        taskCounter: {
                            type: "number",
                            defaultValue: 100,
                            input: false,
                        },
                    },
                },
            },
        }),
        nextCookies(),
    ],
});
