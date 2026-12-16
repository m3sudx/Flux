"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Mail, X } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { ApiClientError } from "@/lib/api-client";
import {
  useRevokeInvitation,
  useWorkspaceInvitations,
} from "../hooks/use-members";

interface PendingInvitationsCardProps {
  workspaceId: string;
}

function formatExpiry(dateIso: string): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return "Pending";
  return `Expires ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function PendingInvitationsCard({
  workspaceId,
}: PendingInvitationsCardProps) {
  const { canManageWorkspace } = useWorkspace();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: invitations, isLoading } = useWorkspaceInvitations(
    workspaceId,
    canManageWorkspace
  );
  const revokeMutation = useRevokeInvitation(workspaceId);

  if (!canManageWorkspace) {
    return null;
  }

  const pendingInvitations = (invitations ?? []).filter(
    (inv) => inv.status === "pending"
  );

  async function handleCopy(id: string, token: string) {
    if (typeof window === "undefined") return;
    const link = `${window.location.origin}/invitations/${token}`;
    await navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  }

  async function handleRevoke(invitationId: string) {
    setErrorMessage(null);
    setRevokingId(invitationId);
    try {
      await revokeMutation.mutateAsync(invitationId);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : "Failed to revoke invitation."
      );
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-[#161618]">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-[#F4F4F5]">
            Pending Invitations
          </h2>
          <span className="rounded-md border border-[#27272A] bg-[#1C1C1F] px-2 py-0.5 font-mono text-xs text-[#A1A1AA]">
            {pendingInvitations.length}
          </span>
        </div>
      </div>

      {errorMessage && (
        <div className="border-b border-rose-500/20 bg-rose-500/10 px-6 py-2.5 text-xs text-rose-400">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-[#FF6B00]" />
        </div>
      ) : pendingInvitations.length === 0 ? (
        <div className="px-6 py-8 text-center text-xs text-[#A1A1AA]">
          No pending invitations. Invite teammates above to collaborate in this
          workspace.
        </div>
      ) : (
        <ul className="divide-y divide-[#27272A]">
          {pendingInvitations.map((invite) => {
            const isCopied = copiedId === invite.id;
            const isRevoking = revokingId === invite.id;

            return (
              <li
                key={invite.id}
                className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C1F] text-[#A1A1AA]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-medium text-[#F4F4F5]">
                      {invite.email}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#A1A1AA]">
                      {formatExpiry(invite.expires_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <RoleBadge role={invite.role} />

                  <button
                    type="button"
                    onClick={() => handleCopy(invite.id, invite.token)}
                    title="Copy invite link"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#1C1C1F] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:border-[#3F3F46]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                        Copy Link
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRevoke(invite.id)}
                    disabled={isRevoking}
                    title="Revoke invitation"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#A1A1AA] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
                  >
                    {isRevoking ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}