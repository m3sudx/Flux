"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AiTaskBreakdownModal } from "@/features/ai/components/AiTaskBreakdownModal";
import {
  ProjectHeader,
  type ProjectViewMode,
} from "@/features/projects/components/ProjectHeader";
import { useProjectDetail } from "@/features/projects/hooks/use-projects";
import { ProjectTasksWorkspace } from "@/features/tasks/components/ProjectTasksWorkspace";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";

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

        <ProjectTasksWorkspace
          projectId={projectId}
          activeView={activeView}
          onViewChange={setActiveView}
        />
      </section>

      <AiTaskBreakdownModal
        isOpen={isBreakdownOpen}
        onClose={() => setIsBreakdownOpen(false)}
        workspaceId={workspaceId}
        projectId={projectId}
      />
    </div>
  );
}