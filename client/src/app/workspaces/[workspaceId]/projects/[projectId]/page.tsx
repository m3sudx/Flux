"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
// Replace with the actual auth hook path used by your sidebar footer
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  ProjectHeader,
  type ProjectViewMode,
} from "@/features/projects/components/ProjectHeader";
import { useProjectDetail } from "@/features/projects/hooks/use-projects";
import { ProjectTasksWorkspace } from "@/features/tasks/components/ProjectTasksWorkspace";

interface ProjectDetailPageProps {
  params: Promise<{ workspaceId: string; projectId: string }>;
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { workspaceId, projectId } = use(params);
  const { user } = useAuth();
  const { data: project, isLoading, isError } = useProjectDetail(projectId);
  const [activeView, setActiveView] = useState<ProjectViewMode>("board");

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

      <section className="mx-auto w-full max-w-[1280px] flex-1 p-6 lg:p-8">
        <ProjectTasksWorkspace
          projectId={projectId}
          activeView={activeView}
          onViewChange={setActiveView}
          currentUserId={user?.id ?? null}
        />
      </section>
    </div>
  );
}