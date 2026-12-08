export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";

export interface WorkspaceListItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  role: WorkspaceRole;
  created_at: string;
}