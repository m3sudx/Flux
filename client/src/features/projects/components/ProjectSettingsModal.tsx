"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useDeleteProject, useUpdateProject } from "../hooks/use-projects";
import type { Project, ProjectStatus } from "../types/project.types";

interface ProjectSettingsModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
}

const STATUS_OPTIONS: Array<{ value: ProjectStatus; label: string }> = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "in_review", label: "In Review" },
  { value: "done", label: "Done" },
];

export function ProjectSettingsModal({
  open,
  onClose,
  project,
}: ProjectSettingsModalProps) {
  const router = useRouter();
  const { workspace, canEdit, canManageWorkspace } = useWorkspace();
  const updateMutation = useUpdateProject(workspace.id, project.id);
  const deleteMutation = useDeleteProject(workspace.id);

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    setName(project.name);
    setDescription(project.description ?? "");
    setStatus(project.status);
    setConfirmDelete(false);
    setErrorMessage(null);
    onClose();
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canEdit) return;
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Project name cannot be empty.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        name: trimmedName,
        description: description.trim() || null,
        status,
      });
      handleClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to update project.";
      setErrorMessage(message);
    }
  };

  const handleDelete = async () => {
    if (!canManageWorkspace) return;
    setErrorMessage(null);

    try {
      await deleteMutation.mutateAsync(project.id);
      onClose();
      router.replace(`/workspaces/${workspace.id}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to delete project.";
      setErrorMessage(message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Project Settings"
      maxWidthClass="max-w-[460px]"
    >
      <div className="flex flex-col gap-6">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            {errorMessage}
          </div>
        )}

        {canEdit && (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-project-name"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Project Name
              </label>
              <input
                id="edit-project-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-sm text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-project-desc"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Description
              </label>
              <textarea
                id="edit-project-desc"
                rows={3}
                maxLength={2000}
                placeholder="Project goals, scope, or deliverables..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-sm text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-project-status"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Status
              </label>
              <select
                id="edit-project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-sm text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={handleClose}
                disabled={updateMutation.isPending || deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={updateMutation.isPending}
                disabled={deleteMutation.isPending}
              >
                Save Changes
              </Button>
            </div>
          </form>
        )}

        {canManageWorkspace && (
          <div className="border-t border-[#27272A] pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Danger Zone
            </h3>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Deleting this project permanently removes it and all of its tasks.
            </p>

            {!confirmDelete ? (
              <div className="mt-3">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                  disabled={updateMutation.isPending}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete Project</span>
                </Button>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3">
                <span className="flex-1 text-xs text-rose-200">
                  Are you sure you want to delete{" "}
                  <strong className="font-semibold">{project.name}</strong>?
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  isLoading={deleteMutation.isPending}
                  onClick={handleDelete}
                >
                  Confirm Delete
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
