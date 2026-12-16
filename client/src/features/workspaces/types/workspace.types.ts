import type { WorkspaceRole } from "@/types/api.types";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  owner_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface WorkspaceWithRole extends Workspace {
  role: WorkspaceRole;
}

export interface CreateWorkspaceDto {
  name: string;
  slug?: string;
}

export interface UpdateWorkspaceDto {
  name: string;
}

export interface WorkspaceContextValue {
  workspace: Workspace;
  role: WorkspaceRole;
  canEdit: boolean;
  canManageWorkspace: boolean;
  isOwner: boolean;
}