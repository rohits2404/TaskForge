import { EmptyState } from "@/components/empty-state";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectsTable } from "@/components/projects/projects-table";
import { Button } from "@/components/ui/button";
import {
    getMembership,
    getOrganizationOwner,
    roleLabels,
} from "@/lib/organizations";
import { can } from "@/lib/permissions";
import {
    countActiveProjects,
    getProjectOwners,
    getProjects,
} from "@/lib/projects";
import { FolderIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

const ProjectsPage = async ({
    params,
    searchParams,
}: PageProps<"/[orgSlug]/projects">) => {
    const { orgSlug } = await params;
    const { q, status, owner, new: openNew } = await searchParams;
    const { organization, role } = await getMembership(orgSlug);
    const organizationOwner = await getOrganizationOwner(organization.id);

    const projects = await getProjects(organization.id, {
        query: typeof q === "string" ? q : undefined,
        status: typeof status === "string" ? status : undefined,
        owner: typeof owner === "string" ? owner : undefined,
    });
    const activeCount = await countActiveProjects(organization.id);
    const owners = await getProjectOwners(organization.id);

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                        Projects
                    </h1>
                    <p className="mt-0.5 text-muted-foreground">
                        {activeCount} Active Projects In {organization.name}
                    </p>
                </div>
                <NewProjectDialog
                    orgSlug={orgSlug}
                    allowed={can(role, { project: ["create"] })}
                    defaultOpen={openNew === "1"}
                    organizationName={organization.name}
                    roleLabel={roleLabels[role]}
                    owner={organizationOwner}
                />
            </div>
            <ProjectFilters owners={owners} />
            <section className="rounded-lg border border-border bg-card shadow-xs">
                {activeCount === 0 && !status ? (
                    <EmptyState
                        icon={<FolderIcon />}
                        title={`No Projects In ${organization.name} Yet`}
                        body="Create A Project For Each Client Or Product. Every Project Gets A Board With Its Own Statuses."
                        className="py-20"
                    >
                        <NewProjectDialog
                            orgSlug={orgSlug}
                            allowed={can(role, { project: ["create"] })}
                            defaultOpen={false}
                            organizationName={organization.name}
                            roleLabel={roleLabels[role]}
                            owner={organizationOwner}
                            label="Create Project"
                        />
                        <Button
                            asChild
                            variant="outline"
                            className="h-9 px-3.5"
                        >
                            <Link href={`/${orgSlug}/team`}>
                                Invite Teammates
                            </Link>
                        </Button>
                    </EmptyState>
                ) : projects.length > 0 ? (
                    <ProjectsTable
                        orgSlug={orgSlug}
                        projects={projects}
                        canEdit={can(role, { project: ["update"] })}
                        canArchive={can(role, { project: ["archive"] })}
                    />
                ) : (
                    <EmptyState
                        icon={<SearchIcon />}
                        title="No Projects Match"
                        body="Try A Different Search Or Clear The Filters."
                        className="py-10"
                    />
                )}
            </section>
        </div>
    );
};

export default ProjectsPage;
