"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Kanban, List, Loader2, Sparkles } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AiTaskBreakdownModal } from "@/features/ai/components/AiTaskBreakdownModal";
import {
  ProjectHeader,
  type ProjectViewMode,
} from "@/features/projects/components/ProjectHeader";
import { useProjectDetail } from "@/features/projects/hooks/use-projects";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { ProjectTasksWorkspace } from "@/features/tasks/components/ProjectTasksWorkspace";

interface ProjectDetailPageProps {
  params: Promise<{ workspaceId: string; projectId: string }>;
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { workspaceId, projectId } = use(params);
  const { role } = useWorkspace();
  const { data: project, isLoading, isError } = useProjectDetail(projectId);
  const [activeView, setActiveView] = useState<ProjectViewMode>("board");
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-[#FF6B00]" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-lg font-semibold text-[#F4F4F5]">
          Project not found or access denied
        </h1>
        <p className="max-w-sm text-xs text-[#A1A1AA]">
          You may not have permission to view this project, or it no longer
          exists.
        </p>
        <Link href={`/workspaces/${workspaceId}`}>
          <Button variant="secondary" size="sm">
            Back to Workspace
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <ProjectHeader
        project={project}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {/* Board / List container slot for the upcoming Tasks module */}
      <section className="mx-auto w-full max-w-[1280px] flex-1 space-y-4 p-6 lg:p-8">
        {role !== "viewer" && (
          <div className="flex items-center justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsBreakdownOpen(true)}
            >
              <Sparkles
                className="mr-1.5 h-3.5 w-3.5 text-[#FF6B00]"
                aria-hidden="true"
              />
              AI Breakdown
            </Button>
          </div>
        )}

        <div
          data-project-board-slot={activeView}
          className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#27272A] bg-[#161618]/50 p-8 text-center"
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#27272A] bg-[#1C1C1F] text-[#FF6B00]">
            {activeView === "board" ? (
              <Kanban className="h-5 w-5" aria-hidden="true" />
            ) : (
              <List className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <h2 className="text-sm font-semibold text-[#F4F4F5]">
            {activeView === "board" ? "Kanban Board" : "Task List"}
          </h2>
          <p className="mt-1 max-w-md text-xs text-[#A1A1AA]">
            Tasks for{" "}
            <span className="font-medium text-[#F4F4F5]">{project.name}</span>{" "}
            will mount here in {activeView} view.
          </p>
        </div>
      </section>

      <AiTaskBreakdownModal
        isOpen={isBreakdownOpen}
        onClose={() => setIsBreakdownOpen(false)}
        workspaceId={workspaceId}
        projectId={projectId}
      <ProjectTasksWorkspace
        projectId={projectId}
        activeView={activeView}
        onViewChange={setActiveView}
      />
    </div>
  );
}