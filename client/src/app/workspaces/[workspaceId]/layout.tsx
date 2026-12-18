"use client";

import { Suspense, use, type ReactNode } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AppShell } from "@/features/workspaces/components/AppShell";
import { ProjectSidebarList } from "@/features/projects/components/ProjectSidebarList";
import { WorkspaceProvider } from "@/features/workspaces/hooks/use-workspace-context";
import {
  useWorkspaceDetail,
  useWorkspaces,
} from "@/features/workspaces/hooks/use-workspaces";

interface WorkspaceLayoutProps {
  children: ReactNode;
  params: Promise<{ workspaceId: string }>;
}

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F0F10]">
      <Loader2 className="h-5 w-5 animate-spin text-[#FF6B00]" />
    </div>
  );
}

function WorkspaceLayoutContent({ children, params }: WorkspaceLayoutProps) {
  const { workspaceId } = use(params);
  const { data, isLoading, isError } = useWorkspaceDetail(workspaceId);
  const { data: workspaces, isLoading: isWorkspacesLoading } = useWorkspaces();

  if (isLoading || (isWorkspacesLoading && !workspaces)) {
    return <FullScreenLoader />;
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0F0F10] px-4 text-center">
        <h1 className="text-lg font-semibold text-[#F4F4F5]">
          Workspace not found or access denied
        </h1>
        <p className="max-w-sm text-xs text-[#A1A1AA]">
          You may not have permission to view this workspace, or it no longer
          exists.
        </p>
        <Link href="/workspaces">
          <Button variant="secondary" size="sm">
            Back to Workspaces
          </Button>
        </Link>
      </div>
    );
  }

  const matchedMembership = workspaces?.find((w) => w.id === workspaceId);
  const resolvedRole = matchedMembership?.role ?? data.role;

  return (
    <WorkspaceProvider workspace={data} role={resolvedRole}>
      <AppShell projectsSlot={<ProjectSidebarList />}>{children}</AppShell>
    </WorkspaceProvider>
  );
}

export default function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <WorkspaceLayoutContent params={params}>
        {children}
      </WorkspaceLayoutContent>
    </Suspense>
  );
}