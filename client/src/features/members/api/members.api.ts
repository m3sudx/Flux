import { apiClient } from "@/lib/api-client";
import type { WorkspaceRole } from "@/types/api.types";
import type {
  InviteMemberDto,
  UpdateMemberRoleDto,
  WorkspaceInvitation,
  WorkspaceMember,
} from "../types/member.types";

interface RawMemberRow {
  id?: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  joined_at?: string;
  created_at?: string;
  email?: string;
  full_name?: string | null;
  avatar_url?: string | null;
  profile?: {
    id?: string;
    email?: string;
    full_name?: string | null;
    avatar_url?: string | null;
  } | null;
  profiles?: {
    id?: string;
    email?: string;
    full_name?: string | null;
    avatar_url?: string | null;
  } | null;
}

function normalizeMember(raw: RawMemberRow): WorkspaceMember {
  const joinedProfile = raw.profile ?? raw.profiles ?? null;

  return {
    id: raw.id,
    workspace_id: raw.workspace_id,
    user_id: raw.user_id,
    role: raw.role,
    joined_at: raw.joined_at ?? raw.created_at ?? new Date().toISOString(),
    profile: {
      id: joinedProfile?.id ?? raw.user_id,
      email: joinedProfile?.email ?? raw.email ?? "unknown@flux.app",
      full_name: joinedProfile?.full_name ?? raw.full_name ?? null,
      avatar_url: joinedProfile?.avatar_url ?? raw.avatar_url ?? null,
    },
  };
}

export async function getWorkspaceMembers(
  workspaceId: string
): Promise<WorkspaceMember[]> {
  const data = await apiClient.get<RawMemberRow[]>(
    `/workspaces/${workspaceId}/members`
  );
  return Array.isArray(data) ? data.map(normalizeMember) : [];
}

export async function updateMemberRole(
  workspaceId: string,
  userId: string,
  dto: UpdateMemberRoleDto
): Promise<WorkspaceMember> {
  const data = await apiClient.patch<RawMemberRow>(
    `/workspaces/${workspaceId}/members/${userId}`,
    dto
  );
  return normalizeMember(data);
}

export async function removeWorkspaceMember(
  workspaceId: string,
  userId: string
): Promise<void> {
  await apiClient.delete<void>(`/workspaces/${workspaceId}/members/${userId}`);
}

export async function getWorkspaceInvitations(
  workspaceId: string
): Promise<WorkspaceInvitation[]> {
  const data = await apiClient.get<WorkspaceInvitation[]>(
    `/workspaces/${workspaceId}/invitations`
  );
  return Array.isArray(data) ? data : [];
}

export async function createWorkspaceInvitation(
  workspaceId: string,
  dto: InviteMemberDto
): Promise<WorkspaceInvitation> {
  return apiClient.post<WorkspaceInvitation>(
    `/workspaces/${workspaceId}/invitations`,
    dto
  );
}

export async function revokeWorkspaceInvitation(
  workspaceId: string,
  invitationId: string
): Promise<void> {
  await apiClient.delete<void>(
    `/workspaces/${workspaceId}/invitations/${invitationId}`
  );
}