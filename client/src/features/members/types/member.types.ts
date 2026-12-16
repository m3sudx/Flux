import type { WorkspaceRole } from "@/types/api.types";

export type AssignableWorkspaceRole = Exclude<WorkspaceRole, "owner">;

export interface MemberProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface WorkspaceMember {
  id?: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  joined_at: string;
  profile: MemberProfile;
}

export type InvitationStatus = "pending" | "accepted" | "revoked" | "expired";

export interface WorkspaceInvitation {
  id: string;
  workspace_id: string;
  email: string;
  role: AssignableWorkspaceRole;
  status: InvitationStatus;
  token: string;
  invited_by?: string;
  expires_at: string;
  created_at: string;
}

export interface InviteMemberDto {
  email: string;
  role: AssignableWorkspaceRole;
}

export interface UpdateMemberRoleDto {
  role: AssignableWorkspaceRole;
}