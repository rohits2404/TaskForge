import type { BoardStatus } from "./status";

type Template = {
    title: string;
    description: string;
    client: string;
    status: BoardStatus[];
    tasks: { title: string; statusKey: string }[];
};

export const templateKeys = ["agency", "product", "empty"] as const;

export type TemplateKey = (typeof templateKeys)[number];

export const templates: Record<TemplateKey, Template> = {
    agency: {
        title: "Client Project",
        description:
            "Kickoff → Building → Client review → Done, With 3 Starter Tasks",
        client: "Your First Client",
        status: [
            { key: "kickoff", name: "Kickoff", color: "#A1A1AA" },
            { key: "build", name: "Building", color: "#2563EB" },
            { key: "client", name: "Client Review", color: "#9333EA" },
            { key: "done", name: "Done", color: "#16A34A" },
        ],
        tasks: [
            { title: "Kickoff Call And Scope Sign-Off", statusKey: "kickoff" },
            { title: "Collect Brand Assets And Logins", statusKey: "kickoff" },
            { title: "Set Up Staging Site", statusKey: "build" },
        ],
    },
    product: {
        title: "Product Roadmap",
        description: "Backlog → Building → QA → Shipped, With 3 Starter Tasks",
        client: "Internal",
        status: [
            { key: "backlog", name: "Backlog", color: "#A1A1AA" },
            { key: "build", name: "Building", color: "#2563EB" },
            { key: "qa", name: "QA", color: "#9333EA" },
            { key: "shipped", name: "Shipped", color: "#16A34A" },
        ],
        tasks: [
            { title: "Define v1 Scope", statusKey: "backlog" },
            { title: "Set Up CI And Preview Deploys", statusKey: "build" },
            { title: "Design Onboarding Flow", statusKey: "backlog" },
        ],
    },
    empty: {
        title: "Start Empty",
        description: "No Projects Yet. You Can Add One From The Dashboard.",
        client: "",
        status: [],
        tasks: [],
    },
};
