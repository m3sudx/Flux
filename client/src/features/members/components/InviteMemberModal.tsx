"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Mail, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ApiClientError } from "@/lib/api-client";
import { useInviteMember } from "../hooks/use-members";
import type {
  AssignableWorkspaceRole,
  WorkspaceInvitation,
} from "../types/member.types";

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
}

const ROLE_OPTIONS: {
  value: AssignableWorkspaceRole;
  label: string;
  description: string;
}[] = [
  {
    value: "admin",
    label: "Admin",
    description: "Can manage members, invitations, projects, and workspace settings.",
  },
  {
    value: "member",
    label: "Member",
    description: "Can create and edit projects, tasks, and comments.",
  },
  {
    value: "viewer",
    label: "Viewer",
    description: "Read-only access to workspace projects and tasks.",
  },
];

export function InviteMemberModal({
  isOpen,
  onClose,
  workspaceId,
}: InviteMemberModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableWorkspaceRole>("member");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdInvite, setCreatedInvite] =
    useState<WorkspaceInvitation | null>(null);
  const [copied, setCopied] = useState(false);

  const inviteMutation = useInviteMember(workspaceId);

  const inviteUrl =
    createdInvite && typeof window !== "undefined"
      ? `${window.location.origin}/invitations/${createdInvite.token}`
      : "";

  function resetForm() {
    setEmail("");
    setRole("member");
    setErrorMessage(null);
    setCreatedInvite(null);
    setCopied(false);
    inviteMutation.reset();
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMessage("Please enter an email address.");
      return;
    }

    try {
      const invitation = await inviteMutation.mutateAsync({
        email: trimmedEmail,
        role,
      });
      setCreatedInvite(invitation);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : "Could not create invitation. Please try again."
      );
    }
  }

  async function handleCopyLink() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal
    open={isOpen}
      onClose={handleClose}
      title={createdInvite ? "Invitation Created" : "Invite Member"}
    >
      {createdInvite ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
            Invitation prepared for{" "}
            <span className="font-mono font-medium text-[#F4F4F5]">
              {createdInvite.email}
            </span>{" "}
            as <span className="font-semibold capitalize">{createdInvite.role}</span>.
            Share the link below so they can accept it.
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#A1A1AA]">
              Invitation Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="h-9 flex-1 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 font-mono text-xs text-[#F4F4F5] focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCopyLink}
                className="shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetForm}
            >
              Invite Another
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleClose}
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
              {errorMessage}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="invite-email"
              className="block text-xs font-medium text-[#A1A1AA]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                id="invite-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teammate@company.com"
                className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] pr-3 pl-9 text-sm text-[#F4F4F5] placeholder-[#A1A1AA]/50 transition-colors focus:border-[#FF6B00] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#A1A1AA]">
              Workspace Role
            </span>
            <div className="space-y-2">
              {ROLE_OPTIONS.map((option) => {
                const isSelected = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRole(option.value)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-[#FF6B00] bg-[#1C1C1F]"
                        : "border-[#27272A] bg-[#0F0F10] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F4F4F5]">
                        {option.label}
                      </span>
                      <span
                        className={`h-3.5 w-3.5 rounded-full border ${
                          isSelected
                            ? "border-4 border-[#FF6B00] bg-[#0F0F10]"
                            : "border-[#52525B]"
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={inviteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={inviteMutation.isPending}
            >
              <UserPlus className="mr-1.5 h-3.5 w-3.5" />
              Send Invitation
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}