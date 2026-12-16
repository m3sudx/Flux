"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut, Trash2 } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { workspaceKeys } from "@/features/workspaces/hooks/use-workspaces";
import { ApiClientError } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
import {
  useRemoveMember,
  useUpdateMemberRole,
  useWorkspaceMembers,
} from "../hooks/use-members";
import type {
  AssignableWorkspaceRole,
  WorkspaceMember,
} from "../types/member.types";

interface MembersListCardProps {
  workspaceId: string;
}

function getInitials(name: string | null, email: string): string {
  const source = (name || email.split("@")[0] || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function MembersListCard({ workspaceId }: MembersListCardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canManageWorkspace } = useWorkspace();

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<WorkspaceMember | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: members, isLoading, isError } = useWorkspaceMembers(workspaceId);
  const updateRoleMutation = useUpdateMemberRole(workspaceId);
  const removeMemberMutation = useRemoveMember(workspaceId);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id ?? null);
    });
  }, []);

  async function handleRoleChange(
    userId: string,
    newRole: AssignableWorkspaceRole
  ) {
    setActionError(null);
    try {
      await updateRoleMutation.mutateAsync({
        userId,
        dto: { role: newRole },
      });
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update member role."
      );
    }
  }

  async function handleConfirmRemove() {
    if (!memberToRemove) return;
    setActionError(null);

    const isSelf = memberToRemove.user_id === currentUserId;

    try {
      await removeMemberMutation.mutateAsync(memberToRemove.user_id);
      setMemberToRemove(null);

      if (isSelf) {
        await queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
        router.push("/workspaces");
      }
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to remove member from workspace."
      );
    }
  }

  const isLeavingSelf =
    memberToRemove !== null && memberToRemove.user_id === currentUserId;

  return (
    <>
      <section className="rounded-xl border border-[#27272A] bg-[#161618]">
        <div className="flex items-center justify-between border-b border-[#27272A] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-[#F4F4F5]">
              Active Members
            </h2>
            <span className="rounded-md border border-[#27272A] bg-[#1C1C1F] px-2 py-0.5 font-mono text-xs text-[#A1A1AA]">
              {members?.length ?? 0}
            </span>
          </div>
        </div>

        {actionError && (
          <div className="border-b border-rose-500/20 bg-rose-500/10 px-6 py-2.5 text-xs text-rose-400">
            {actionError}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-[#FF6B00]" />
          </div>
        ) : isError ? (
          <div className="px-6 py-8 text-center text-xs text-rose-400">
            Could not load workspace members.
          </div>
        ) : !members || members.length === 0 ? (
          <div className="px-6 py-8 text-center text-xs text-[#A1A1AA]">
            No active members found.
          </div>
        ) : (
          <ul className="divide-y divide-[#27272A]">
            {members.map((member) => {
              const isSelf = member.user_id === currentUserId;
              const isOwnerRow = member.role === "owner";
              const canEditRow =
                canManageWorkspace && !isOwnerRow && !isSelf;
              const displayName =
                member.profile.full_name ||
                member.profile.email.split("@")[0];

              return (
                <li
                  key={member.user_id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {member.profile.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.profile.avatar_url}
                        alt={displayName}
                        className="h-9 w-9 shrink-0 rounded-full border border-[#27272A] object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C1F] text-xs font-semibold text-[#F4F4F5]">
                        {getInitials(
                          member.profile.full_name,
                          member.profile.email
                        )}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-[#F4F4F5]">
                          {displayName}
                        </p>
                        {isSelf && (
                          <span className="rounded border border-[#27272A] bg-[#1C1C1F] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
                            You
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono text-xs text-[#A1A1AA]">
                        {member.profile.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    {canEditRow ? (
                      <>
                        <select
                          aria-label={`Role for ${displayName}`}
                          value={member.role}
                          disabled={updateRoleMutation.isPending}
                          onChange={(e) =>
                            handleRoleChange(
                              member.user_id,
                              e.target.value as AssignableWorkspaceRole
                            )
                          }
                          className="h-8 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors focus:border-[#FF6B00] focus:outline-none disabled:opacity-50"
                        >
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                          <option value="viewer">Viewer</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => setMemberToRemove(member)}
                          title={`Remove ${displayName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#A1A1AA] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <RoleBadge role={member.role} />
                        {isSelf && !isOwnerRow && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setMemberToRemove(member)}
                            className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                          >
                            <LogOut className="mr-1.5 h-3.5 w-3.5" />
                            Leave
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal
        open={memberToRemove !== null}
        onClose={() => setMemberToRemove(null)}
        title={isLeavingSelf ? "Leave Workspace" : "Remove Member"}
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[#A1A1AA]">
            {isLeavingSelf ? (
              <>
                Are you sure you want to leave this workspace? You will lose
                access to all projects and tasks until re-invited.
              </>
            ) : (
              <>
                Are you sure you want to remove{" "}
                <span className="font-medium text-[#F4F4F5]">
                  {memberToRemove?.profile.full_name ||
                    memberToRemove?.profile.email}
                </span>{" "}
                from this workspace?
              </>
            )}
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setMemberToRemove(null)}
              disabled={removeMemberMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={removeMemberMutation.isPending}
              onClick={handleConfirmRemove}
            >
              {isLeavingSelf ? "Leave Workspace" : "Remove Member"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}