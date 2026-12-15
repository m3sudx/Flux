"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ApiClientError } from "@/lib/api-client";
import { useCreateWorkspace } from "../hooks/use-workspaces";

interface CreateWorkspaceModalProps {
  open: boolean;
  onClose: () => void;
}

function toSlugPreview(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CreateWorkspaceModal({
  open,
  onClose,
}: CreateWorkspaceModalProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const createMutation = useCreateWorkspace();

  const slugPreview = toSlugPreview(name);

  function handleClose() {
    if (createMutation.isPending) return;
    setName("");
    setErrorMessage(null);
    onClose();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("Workspace name must be at least 2 characters.");
      return;
    }

    setErrorMessage(null);

    try {
      const workspace = await createMutation.mutateAsync({
        name: trimmedName,
      });
      setName("");
      onClose();
      router.push(`/workspaces/${workspace.id}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Failed to create workspace. Please try again.");
      }
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create Workspace"
      maxWidthClass="max-w-[440px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="workspace-name"
            className="mb-1.5 block text-xs font-medium text-muted"
          >
            Workspace Name
          </label>
          <input
            id="workspace-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Acme Engineering"
            maxLength={60}
            className="h-10 w-full rounded-lg border border-border bg-canvas px-3 text-sm text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none"
          />
          {slugPreview && (
            <p className="mt-1.5 font-mono text-xs text-muted">
              slug: <span className="text-ink">{slugPreview}</span>
            </p>
          )}
        </div>

        {errorMessage && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={createMutation.isPending}
          >
            Create Workspace
          </Button>
        </div>
      </form>
    </Modal>
  );
}