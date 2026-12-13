import { ActivityTimeline } from "@/components/activity-timeline";
import { SeatUsageBar } from "@/components/billing/seat-usage-bar";
import { ActiveProjects } from "@/components/dashboard/active-projects";
import { CompletedChart } from "@/components/dashboard/completed-chart";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MyTasks } from "@/components/dashboard/my-tasks";
import { Panel } from "@/components/dashboard/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { getSeatUsage } from "@/lib/billing";
import {
    getActiveProjects,
    getCompletedThisWeek,
    getDashboardStats,
    getMyTasks,
    getRecentActivity,
} from "@/lib/dashboard";
import { getMembership, roleLabels } from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
import { CalendarIcon, FolderIcon, KanbanIcon, UsersIcon } from "lucide-react";
import React from "react";

const DashboardPage = async ({ params }: PageProps<"/[orgSlug]">) => {
    const { orgSlug } = await params;
    const { organization, role } = await getMembership(orgSlug);
    const { user } = await requireSession();
    const stats = await getDashboardStats(organization.id);
    const activeProjects = await getActiveProjects(organization.id);
    const myTasks = await getMyTasks(organization.id, user.id);
    const activity = await getRecentActivity(organization.id);
    const completedThisWeek = await getCompletedThisWeek(organization.id);
    const seats = await getSeatUsage(organization.id);

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
            <DashboardHeader
                firstName={user.name.split(" ")[0]}
                organizationName={organization.name}
                orgSlug={orgSlug}
                roleLabel={roleLabels[role]}
                canCreateProjects={can(role, { project: ["create"] })}
            />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                    label="Active Projects"
                    icon={<FolderIcon />}
                    value={String(stats.activeProjects)}
                    sub={
                        stats.totalProjects > 0
                            ? `Of ${stats.totalProjects} · ${stats.atRiskProjects} At Risk`
                            : "No Projects Yet"
                    }
                />
                <StatCard
                    label="Open Tasks"
                    icon={<KanbanIcon />}
                    value={String(stats.openTasks)}
                    sub={
                        stats.openTasks > 0
                            ? "Across The Organization"
                            : "Nothing To Do Yet"
                    }
                />
                <StatCard
                    label="Due This Week"
                    icon={<CalendarIcon />}
                    value={String(stats.dueThisWeek)}
                    sub={
                        stats.overdue > 0
                            ? `${stats.overdue} Overdue`
                            : "Nothing Overdue"
                    }
                    tone={stats.overdue > 0 ? "danger" : "default"}
                />
                <StatCard
                    label="Seats Used"
                    icon={<UsersIcon />}
                    value={`${seats.used} / ${seats.limit}`}
                    sub={
                        seats.full
                            ? "Seat Limit Reached"
                            : `${seats.planLabel} Plan`
                    }
                    tone={seats.full ? "warn" : "default"}
                >
                    <SeatUsageBar
                        percent={seats.percent}
                        fullTone="warning"
                        className="mt-2 block"
                    />
                </StatCard>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="flex min-w-0 flex-col gap-4">
                    <ActiveProjects
                        orgSlug={orgSlug}
                        projects={activeProjects}
                    />
                    <MyTasks
                        orgSlug={orgSlug}
                        taskPrefix={organization.taskPrefix}
                        tasks={myTasks}
                    />
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    <Panel
                        title="Recent Activity"
                        action={
                            <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted px-1.75 text-[11px] font-medium text-foreground-secondary">
                                Live
                            </span>
                        }
                    >
                        <div className="px-4 pt-1.5 pb-2.5">
                            <ActivityTimeline items={activity} />
                        </div>
                    </Panel>
                    <CompletedChart days={completedThisWeek} />
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
