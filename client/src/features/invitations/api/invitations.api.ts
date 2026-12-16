import { apiClient } from "@/lib/api-client";
import type { WorkspaceRole } from "@/types/api.types";
import type { AcceptInvitationResult } from "../types/invitation.types";

interface RawAcceptInvitationResponse {
  workspace_id?: string;
  workspaceId?: string;
  role?: WorkspaceRole;
  workspace_name?: string;
  workspace?: {
    id?: string;
    name?: string;
  };
}

export async function acceptWorkspaceInvitation(
  token: string
): Promise<AcceptInvitationResult> {
  const raw = await apiClient.post<RawAcceptInvitationResponse>(
    `/invitations/${encodeURIComponent(token)}/accept`
  );

  const workspaceId =
    raw?.workspace_id ?? raw?.workspaceId ?? raw?.workspace?.id;

  if (!workspaceId) {
    throw new Error("Invalid invitation response: missing workspace ID.");
  }

  return {
    workspace_id: workspaceId,
    role: raw?.role ?? "member",
    workspace_name: raw?.workspace_name ?? raw?.workspace?.name,
  };
}