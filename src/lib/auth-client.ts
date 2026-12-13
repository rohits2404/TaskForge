import { organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { ac, manager, member, owner } from "@/lib/permissions";

export const authClient = createAuthClient({
    plugins: [
        organizationClient({
            ac,
            roles: { owner, manager, member },
        }),
    ],
});
