"use client";

import { FolderKanban } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { WorkspaceGeneralSettings } from "@/features/workspaces/components/WorkspaceGeneralSettings";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";

export default function WorkspaceHomePage() {
  const { workspace, role } = useWorkspace();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-ink">
              {workspace.name}
            </h1>
            <RoleBadge role={role} />
          </div>
          <p className="mt-1 font-mono text-xs text-muted">
            slug: {workspace.slug}
          </p>
        </div>
      </div>

      {/* Teammate's Projects Overview Slot */}
      <div className="rounded-xl border border-dashed border-border bg-surface/60 p-8 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-elevated text-muted">
          <FolderKanban className="h-5 w-5" />
        </div>
        <h2 className="text-sm font-semibold text-ink">
          No project selected
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted">
          Select a project from the sidebar or create a new one to view its
          Kanban board and tasks.
        </p>
      </div>

      {/* Temporary check for Workspace Rename & Delete Settings */}
      <WorkspaceGeneralSettings />
    </div>
  );
}