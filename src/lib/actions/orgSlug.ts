"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { getMembership } from "../organizations";
import { formatTaskKey, parseStatus } from "../status";

export async function completeTask(orgSlug: string, taskId: string) {
    const { organization, userId } = await getMembership(orgSlug);

    const task = await db.task.findFirst({
        where: { id: taskId, organizationId: organization.id },
        include: { project: true },
    });
    if (!task || task.completedAt) {
        return;
    }

    const statuses = parseStatus(task.project.statuses);
    const lastColumn = statuses[statuses.length - 1];

    await db.task.update({
        where: { id: task.id },
        data: { completedAt: new Date(), statusKey: lastColumn?.key },
    });
    await db.activity.create({
        data: {
            organizationId: organization.id,
            taskId: task.id,
            actorId: userId,
            type: "COMPLETED",
            verb: "completed",
            target: formatTaskKey(organization.taskPrefix, task.number),
        },
    });

    revalidatePath(`/${orgSlug}`);
}
