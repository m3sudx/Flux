"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ApiClientError } from "@/lib/api-client";
import { useCreateWorkspace } from "../hooks/use-workspaces";

export function EmptyWorkspaceOnboarding() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const createMutation = useCreateWorkspace();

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
      router.push(`/workspaces/${workspace.id}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to create workspace. Please try again.");
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
      <div className="mb-8">
        <Logo />
      </div>

      <div className="w-full max-w-110 rounded-xl border border-border bg-surface p-8">
        <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
          <FolderPlus className="h-5 w-5" />
        </div>

        <h1 className="text-xl font-semibold text-ink">
          Create your workspace
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Workspaces organize your team&apos;s projects, Kanban boards, and AI
          task workflows in one place.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="onboarding-workspace-name"
              className="mb-1.5 block text-xs font-medium text-muted"
            >
              Workspace Name
            </label>
            <input
              id="onboarding-workspace-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Engineering"
              maxLength={60}
              className="h-10 w-full rounded-lg border border-border bg-canvas px-3 text-sm text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none"
            />
          </div>

          {errorMessage && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
              {errorMessage}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={createMutation.isPending}
          >
            Create Workspace & Continue
          </Button>
        </form>
      </div>
    </div>
  );
}