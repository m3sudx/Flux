import { apiClient } from "@/lib/api-client";
import type { WorkspaceRole } from "@/types/api.types";
import type {
  CreateWorkspaceDto,
  UpdateWorkspaceDto,
  Workspace,
  WorkspaceWithRole,
} from "../types/workspace.types";

type RawWorkspacePayload = Workspace & {
  role?: WorkspaceRole;
  membership?: { role?: WorkspaceRole };
  workspace?: Workspace;
};

function normalizeWorkspaceWithRole(raw: RawWorkspacePayload): WorkspaceWithRole {
  const base = raw.workspace ?? raw;
  const role: WorkspaceRole =
    raw.role ?? raw.membership?.role ?? "owner";

  return {
    id: base.id,
    name: base.name,
    slug: base.slug,
    owner_id: base.owner_id,
    created_at: base.created_at,
    updated_at: base.updated_at,
    role,
  };
}

export async function getWorkspaces(): Promise<WorkspaceWithRole[]> {
  const result = await apiClient.get<
    RawWorkspacePayload[] | { workspaces: RawWorkspacePayload[] }
  >("/workspaces");

  const list = Array.isArray(result) ? result : result?.workspaces ?? [];
  return list.map(normalizeWorkspaceWithRole);
}

export async function getWorkspaceById(
  workspaceId: string
): Promise<WorkspaceWithRole> {
  const result = await apiClient.get<RawWorkspacePayload>(
    `/workspaces/${workspaceId}`
  );
  return normalizeWorkspaceWithRole(result);
}

export async function createWorkspace(
  dto: CreateWorkspaceDto
): Promise<WorkspaceWithRole> {
  const result = await apiClient.post<RawWorkspacePayload>("/workspaces", dto);
  const normalized = normalizeWorkspaceWithRole(result);
  return {
    ...normalized,
    role: normalized.role || "owner",
  };
}

export async function updateWorkspace(
  workspaceId: string,
  dto: UpdateWorkspaceDto
): Promise<Workspace> {
  const result = await apiClient.patch<RawWorkspacePayload>(
    `/workspaces/${workspaceId}`,
    dto
  );
  return result.workspace ?? result;
}

export async function deleteWorkspace(workspaceId: string): Promise<void> {
  await apiClient.delete(`/workspaces/${workspaceId}`);
}