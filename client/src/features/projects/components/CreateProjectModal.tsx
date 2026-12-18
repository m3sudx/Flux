"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useCreateProject } from "../hooks/use-projects";
import { PROJECT_ACCENT_SWATCHES } from "../types/project.types";

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateProjectModal({ open, onClose }: CreateProjectModalProps) {
  const router = useRouter();
  const { workspace } = useWorkspace();
  const createMutation = useCreateProject(workspace.id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(PROJECT_ACCENT_SWATCHES[0].value);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetAndClose = () => {
    setName("");
    setDescription("");
    setColor(PROJECT_ACCENT_SWATCHES[0].value);
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Project name is required.");
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        name: trimmedName,
        description: description.trim() || null,
        color,
      });
      resetAndClose();
      router.push(`/workspaces/${workspace.id}/projects/${created.id}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to create project.";
      setErrorMessage(message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Create Project"
      maxWidthClass="max-w-[440px]"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="create-project-name"
            className="text-xs font-medium text-[#A1A1AA]"
          >
            Project Name
          </label>
          <input
            id="create-project-name"
            type="text"
            required
            maxLength={100}
            placeholder="Design System v2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-sm text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="create-project-desc"
            className="text-xs font-medium text-[#A1A1AA]"
          >
            Description
          </label>
          <textarea
            id="create-project-desc"
            rows={3}
            maxLength={2000}
            placeholder="Optional summary of goals, scope, or deliverables..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-sm text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#A1A1AA]">
            Accent Color
          </span>
          <div
            className="flex items-center gap-3"
            role="radiogroup"
            aria-label="Accent Color"
          >
            {PROJECT_ACCENT_SWATCHES.map((swatch) => {
              const isSelected = color === swatch.value;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={swatch.label}
                  onClick={() => setColor(swatch.value)}
                  style={{ backgroundColor: swatch.value }}
                  className={cn(
                    "h-6 w-6 rounded-full transition-transform cursor-pointer",
                    isSelected
                      ? "ring-2 ring-[#F4F4F5] ring-offset-2 ring-offset-[#161618]"
                      : "hover:scale-110"
                  )}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={resetAndClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={createMutation.isPending}
          >
            Create Project
          </Button>
        </div>
      </form>
    </Modal>
  );
}
