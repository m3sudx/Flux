"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ApiClientError } from "@/lib/api-client";
import { useWorkspace } from "../hooks/use-workspace-context";
import {
  useDeleteWorkspace,
  useUpdateWorkspace,
} from "../hooks/use-workspaces";

export function WorkspaceGeneralSettings() {
  const router = useRouter();
  const { workspace, canManageWorkspace, isOwner } = useWorkspace();

  const [name, setName] = useState(workspace.name);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const updateMutation = useUpdateWorkspace(workspace.id);
  const deleteMutation = useDeleteWorkspace();

  if (!canManageWorkspace && !isOwner) {
    return null;
  }

  async function handleRename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = name.trim();

    if (trimmed.length < 2) {
      setFeedback({
        type: "error",
        text: "Workspace name must be at least 2 characters.",
      });
      return;
    }

    setFeedback(null);

    try {
      await updateMutation.mutateAsync({ name: trimmed });
      setFeedback({ type: "success", text: "Workspace settings updated." });
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Failed to update workspace.";
      setFeedback({ type: "error", text: message });
    }
  }

  async function handleDelete() {
    if (confirmName !== workspace.name) return;
    setDeleteError(null);

    try {
      await deleteMutation.mutateAsync(workspace.id);
      setDeleteOpen(false);
      router.push("/workspaces");
    } catch (err) {
      setDeleteError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete workspace."
      );
    }
  }

  return (
    <div className="space-y-5">
      {canManageWorkspace && (
        <section className="rounded-xl border border-[#27272A] bg-[#161618] p-6">
          <h2 className="text-base font-semibold text-[#F4F4F5]">
            Workspace General Settings
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Update how this workspace appears across boards and invitations.
          </p>

          <form onSubmit={handleRename} className="mt-4 max-w-md space-y-4">
            <div>
              <label
                htmlFor="settings-workspace-name"
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                Workspace Name
              </label>
              <input
                id="settings-workspace-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-sm text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none"
              />
            </div>

            {feedback && (
              <p
                className={
                  feedback.type === "success"
                    ? "text-xs text-emerald-400"
                    : "text-xs text-rose-400"
                }
              >
                {feedback.text}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={name.trim() === workspace.name}
              isLoading={updateMutation.isPending}
            >
              Save Changes
            </Button>
          </form>
        </section>
      )}

      {isOwner && (
        <section className="rounded-xl border border-rose-500/25 bg-[#161618] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold text-rose-400">
                Delete Workspace
              </h3>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Permanently remove this workspace, its projects, tasks, and AI
                history. This action cannot be undone.
              </p>
            </div>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setConfirmName("");
                setDeleteError(null);
                setDeleteOpen(true);
              }}
            >
              Delete Workspace
            </Button>
          </div>
        </section>
      )}

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={
          <span className="inline-flex items-center gap-2 text-rose-400">
            <AlertTriangle className="h-4 w-4" />
            Delete Workspace
          </span>
        }
        maxWidthClass="max-w-[440px]"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[#A1A1AA]">
            Type{" "}
            <span className="font-mono font-semibold text-[#F4F4F5]">
              {workspace.name}
            </span>{" "}
            below to permanently delete this workspace and all associated data.
          </p>

          <input
            type="text"
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder={workspace.name}
            className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-sm text-[#F4F4F5] focus:border-rose-500 focus:outline-none"
          />

          {deleteError && (
            <p className="text-xs text-rose-400">{deleteError}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={confirmName !== workspace.name}
              isLoading={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Permanently Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}