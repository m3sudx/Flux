"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useProjects } from "../hooks/use-projects";
import { getProjectAccentColor } from "../types/project.types";
import { CreateProjectModal } from "./CreateProjectModal";

export function ProjectSidebarList() {
  const pathname = usePathname();
  const { workspace, canEdit } = useWorkspace();
  const { data: projects, isLoading } = useProjects(workspace.id);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <nav aria-label="Projects" className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-2.5 pb-1">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
            PROJECTS
          </span>
          {canEdit && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              aria-label="Create new project"
              title="New project"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-1.5 px-1">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-9 w-full animate-pulse rounded-lg bg-[#1C1C1F]/60"
              />
            ))}
          </div>
        ) : !projects || projects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#27272A] px-3 py-3 text-center">
            <p className="text-xs text-[#A1A1AA]">No projects yet</p>
            {canEdit && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="mt-1.5 text-xs font-medium text-[#FF6B00] hover:opacity-90 cursor-pointer"
              >
                + Create project
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {projects.map((project) => {
              const href = `/workspaces/${workspace.id}/projects/${project.id}`;
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              const accentColor = getProjectAccentColor(
                project.id,
                project.color
              );

              return (
                <Link
                  key={project.id}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-[#1C1C1F] text-[#F4F4F5]"
                      : "text-[#A1A1AA] hover:bg-[#1C1C1F]/70 hover:text-[#F4F4F5]"
                  )}
                >
                  {isActive && (
                    <span
                      className="absolute bottom-1.5 left-0 top-1.5 w-0.5 rounded-full bg-[#FF6B00]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: accentColor }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{project.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
