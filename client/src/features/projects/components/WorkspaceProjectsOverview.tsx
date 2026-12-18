"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FolderKanban, Plus } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useProjects } from "../hooks/use-projects";
import { getProjectAccentColor } from "../types/project.types";
import { CreateProjectModal } from "./CreateProjectModal";

function formatProjectDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function WorkspaceProjectsOverview() {
  const { workspace, role, canEdit } = useWorkspace();
  const { data: projects, isLoading, isError } = useProjects(workspace.id);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 p-6 lg:p-8">
      {/* Top Workspace Banner Card */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#27272A] bg-[#161618] p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F4F4F5]">
              {workspace.name}
            </h1>
            <RoleBadge role={role} />
          </div>
          <span className="font-mono text-xs text-[#A1A1AA]">
            slug: {workspace.slug}
          </span>
        </div>

        {canEdit && (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </Button>
        )}
      </header>

      {/* Projects Grid / States */}
      {isLoading ? (
        <section aria-label="Loading projects" className="flex flex-col gap-4">
          <div className="h-4 w-36 animate-pulse rounded bg-[#1C1C1F]" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-xl border border-[#27272A] bg-[#161618]"
              />
            ))}
          </div>
        </section>
      ) : isError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
          Failed to load projects for this workspace. Please refresh and try again.
        </div>
      ) : !projects || projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#27272A] bg-[#161618]/60 p-10 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-[#27272A] bg-[#1C1C1F] text-[#A1A1AA]">
            <FolderKanban className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[#F4F4F5]">
            No projects yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
            {canEdit
              ? "Create your first project to organize tasks, milestones, and AI-assisted workflows."
              : "No projects have been created in this workspace yet."}
          </p>
          {canEdit && (
            <div className="mt-5">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create First Project</span>
              </Button>
            </div>
          )}
        </div>
      ) : (
        <section aria-label="Workspace projects" className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              ACTIVE PROJECTS · {projects.length}
            </span>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const accentColor = getProjectAccentColor(
                project.id,
                project.color
              );
              return (
                <Link
                  key={project.id}
                  href={`/workspaces/${workspace.id}/projects/${project.id}`}
                  className="group flex h-full flex-col justify-between gap-5 rounded-xl border border-[#27272A] bg-[#161618] p-5 transition-colors hover:bg-[#1C1C1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: accentColor }}
                          aria-hidden="true"
                        />
                        <h2 className="truncate text-[15px] font-semibold text-[#F4F4F5]">
                          {project.name}
                        </h2>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-colors group-hover:text-[#F4F4F5]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="line-clamp-2 text-[13px] leading-[18px] text-[#A1A1AA]">
                      {project.description || "No description provided yet."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#27272A] pt-3 font-mono text-[11px] text-[#A1A1AA]">
                    <span className="uppercase">{project.status.replace("_", " ")}</span>
                    <span>Created {formatProjectDate(project.created_at)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
