"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { WorkspaceRole } from "@/types/api.types";
import type {
  Workspace,
  WorkspaceContextValue,
} from "../types/workspace.types";

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

interface WorkspaceProviderProps {
  workspace: Workspace;
  role: WorkspaceRole;
  children: ReactNode;
}

export function WorkspaceProvider({
  workspace,
  role,
  children,
}: WorkspaceProviderProps) {
  const value = useMemo<WorkspaceContextValue>(
    () => ({
      workspace,
      role,
      canEdit: role !== "viewer",
      canManageWorkspace: role === "owner" || role === "admin",
      isOwner: role === "owner",
    }),
    [workspace, role]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside a WorkspaceProvider");
  }
  return context;
}