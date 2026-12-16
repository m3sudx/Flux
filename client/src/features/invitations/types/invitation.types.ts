import type { WorkspaceRole } from "@/types/api.types";

export interface AcceptInvitationResult {
  workspace_id: string;
  role: WorkspaceRole;
  workspace_name?: string;
}

export type InvitationErrorKind =
  | "unauthenticated"
  | "email_mismatch"
  | "invalid_or_expired"
  | "generic";

export interface NormalizedInvitationError {
  kind: InvitationErrorKind;
  message: string;
}