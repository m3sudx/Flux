"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Kanban, List, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import {
  getProjectAccentColor,
  type Project,
} from "../types/project.types";
import { ProjectSettingsModal } from "./ProjectSettingsModal";

export type ProjectViewMode = "board" | "list";

interface ProjectHeaderProps {
  project: Project;
  activeView: ProjectViewMode;
  onViewChange: (view: ProjectViewMode) => void;
}

export function ProjectHeader({
  project,
  activeView,
  onViewChange,
}: ProjectHeaderProps) {
  const { workspace, canEdit, canManageWorkspace } = useWorkspace();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const canOpenSettings = canEdit || canManageWorkspace;
  const accentColor = getProjectAccentColor(project.id, project.color);

  return (
    <>
      <header className="border-b border-[#27272A] bg-[#0F0F10] px-6 py-5 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#A1A1AA]"
          >
            <Link
              href={`/workspaces/${workspace.id}`}
              className="transition-colors hover:text-[#F4F4F5]"
            >
              {workspace.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-[#F4F4F5]">
              {project.name}
            </span>
          </nav>

          {/* Title + Actions */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                <h1 className="truncate text-2xl font-semibold tracking-tight text-[#F4F4F5]">
                  {project.name}
                </h1>
                <span className="rounded-md border border-[#27272A] bg-[#161618] px-2 py-0.5 font-mono text-[11px] uppercase text-[#A1A1AA]">
                  {project.status.replace("_", " ")}
                </span>
              </div>
              {project.description && (
                <p className="max-w-2xl text-[13px] leading-[18px] text-[#A1A1AA]">
                  {project.description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* View Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Project view"
                className="inline-flex items-center rounded-lg border border-[#27272A] bg-[#161618] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "board"}
                  onClick={() => onViewChange("board")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    activeView === "board"
                      ? "bg-[#1C1C1F] text-[#F4F4F5]"
                      : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                  )}
                >
                  <Kanban className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Board</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "list"}
                  onClick={() => onViewChange("list")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    activeView === "list"
                      ? "bg-[#1C1C1F] text-[#F4F4F5]"
                      : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                  )}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>List</span>
                </button>
              </div>

              {canOpenSettings && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSettingsOpen(true)}
                >
                  <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Settings</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {canOpenSettings && (
        <ProjectSettingsModal
          key={`${project.id}-${project.name}-${project.status}-${settingsOpen}`}
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          project={project}
        />
      )}
    </>
  );
}
