import { apiClient } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
import type {
  CreateWorkspaceDto,
  UpdateWorkspaceDto,
  Workspace,
  WorkspaceWithRole,
} from "../types/workspace.types";
import { WorkspaceRole} from "@/types/api.types";
interface RawWorkspacePayload {
  id?: string;
  user_id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  created_at?: string;
  role?: WorkspaceRole;
  workspaces?: Workspace;
  workspace?: Workspace;
}

function normalizeWorkspaceWithRole(raw: RawWorkspacePayload): WorkspaceWithRole {
  const nested = raw.workspaces ?? raw.workspace;
  return {
    id: nested?.id ?? raw.id ?? "",
    name: nested?.name ?? raw.name ?? "Untitled Workspace",
    slug: nested?.slug ?? raw.slug ?? "",
    description: nested?.description ?? raw.description ?? null,
    created_at: nested?.created_at ?? raw.created_at ?? new Date().toISOString(),
    role: raw.role ?? "member",
  };
}

export async function getWorkspaces(): Promise<WorkspaceWithRole[]> {
  const supabase = createClient();
  const [{ data: authData }, data] = await Promise.all([
    supabase.auth.getUser(),
    apiClient.get<RawWorkspacePayload[]>("/workspaces"),
  ]);

  if (!Array.isArray(data)) return [];

  const currentUserId = authData.user?.id;
  const ownRows = currentUserId
    ? data.filter((row) => !row.user_id || row.user_id === currentUserId)
    : data;

  const deduped = new Map<string, WorkspaceWithRole>();
  for (const row of ownRows) {
    const normalized = normalizeWorkspaceWithRole(row);
    if (!normalized.id) continue;
    // Prefer 'owner' if duplicate rows still exist before backend filter is applied
    const existing = deduped.get(normalized.id);
    if (!existing || normalized.role === "owner") {
      deduped.set(normalized.id, normalized);
    }
  }

  return Array.from(deduped.values());
}

export async function getWorkspaceById(id: string): Promise<WorkspaceWithRole> {
  const data = await apiClient.get<RawWorkspacePayload>(`/workspaces/${id}`);
  return normalizeWorkspaceWithRole(data);
}

export async function createWorkspace(dto: CreateWorkspaceDto): Promise<Workspace> {
  return apiClient.post<Workspace>("/workspaces", dto);
}

export async function updateWorkspace(
  id: string,
  dto: UpdateWorkspaceDto
): Promise<Workspace> {
  return apiClient.patch<Workspace>(`/workspaces/${id}`, dto);
}

export async function deleteWorkspace(id: string): Promise<void> {
  await apiClient.delete<void>(`/workspaces/${id}`);
}