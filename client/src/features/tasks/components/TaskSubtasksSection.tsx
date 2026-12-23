"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { Check, ListChecks, Plus, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { AiTaskBreakdownModal } from "@/features/ai/components/AiTaskBreakdownModal";
import type { AiSubtask } from "@/features/ai/types/ai.types";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import {
  useCreateSubtask,
  useDeleteSubtask,
  useTaskSubtasks,
  useUpdateSubtask,
} from "../hooks/use-tasks";
import type { Task, TaskSubtask } from "../types/task.types";

interface TaskSubtasksSectionProps {
  task: Task;
  projectId: string;
  onBreakdownOpenChange?: (open: boolean) => void;
}

export function TaskSubtasksSection({
  task,
  projectId,
  onBreakdownOpenChange,
}: TaskSubtasksSectionProps) {
  const { workspace, role } = useWorkspace();
  const canWrite = role !== "viewer";

  const { data: subtasks = [], isLoading } = useTaskSubtasks(
    workspace.id,
    task.id
  );
  const createMutation = useCreateSubtask(workspace.id, projectId, task.id);
  const updateMutation = useUpdateSubtask(workspace.id, projectId, task.id);
  const deleteMutation = useDeleteSubtask(workspace.id, projectId, task.id);

  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  const setBreakdownOpen = (open: boolean) => {
    setIsBreakdownOpen(open);
    onBreakdownOpenChange?.(open);
  };

  useEffect(() => {
    return () => {
      onBreakdownOpenChange?.(false);
    };
  }, [onBreakdownOpenChange]);

  const total = subtasks.length;
  const completed = subtasks.filter((s) => s.is_completed).length;
  const isAllComplete = total > 0 && completed === total;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleToggle = (subtask: TaskSubtask) => {
    if (!canWrite) return;
    setErrorMessage(null);
    updateMutation.mutate(
      {
        subtaskId: subtask.id,
        dto: { is_completed: !subtask.is_completed },
      },
      {
        onError: (err) => {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to update subtask."
          );
        },
      }
    );
  };

  const handleCreate = async () => {
    if (!canWrite) return;
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    setErrorMessage(null);
    try {
      const maxPos = subtasks.reduce(
        (max, s) => (s.position > max ? s.position : max),
        -1
      );
      await createMutation.mutateAsync({
        title: trimmed,
        position: maxPos + 1,
      });
      setNewTitle("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to add subtask."
      );
    }
  };

  const handleApplyAiSubtasks = async (aiSubtasks: AiSubtask[]) => {
    if (!canWrite) return;

    const titles = aiSubtasks
      .map((item) => item.title.trim())
      .filter((t) => t.length > 0);

    if (titles.length === 0) return;

    setErrorMessage(null);
    let nextPosition =
      subtasks.reduce((max, s) => (s.position > max ? s.position : max), -1) +
      1;

    // Sequential inserts keep Gemini's step order intact
    for (const title of titles) {
      await createMutation.mutateAsync({
        title,
        position: nextPosition,
      });
      nextPosition += 1;
    }
  };

  const handleCreateKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCreate();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setNewTitle("");
      setIsAdding(false);
    }
  };

  const startEditing = (subtask: TaskSubtask) => {
    if (!canWrite) return;
    setEditingId(subtask.id);
    setEditingTitle(subtask.title);
  };

  const commitEdit = (subtask: TaskSubtask) => {
    const trimmed = editingTitle.trim();
    setEditingId(null);
    if (!trimmed || trimmed === subtask.title) return;

    setErrorMessage(null);
    updateMutation.mutate(
      {
        subtaskId: subtask.id,
        dto: { title: trimmed },
      },
      {
        onError: (err) => {
          setErrorMessage(
            err instanceof Error ? err.message : "Failed to rename subtask."
          );
        },
      }
    );
  };

  const handleEditKeyDown = (
    subtask: TaskSubtask,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEdit(subtask);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditingId(null);
      setEditingTitle("");
    }
  };

  const handleDelete = (subtaskId: string) => {
    if (!canWrite) return;
    setErrorMessage(null);
    deleteMutation.mutate(subtaskId, {
      onError: (err) => {
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to delete subtask."
        );
      },
    });
  };

  return (
    <section
      aria-label="Subtasks"
      className="flex flex-col gap-3.5 border-t border-[#27272A] pt-5"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListChecks
            className={cn(
              "h-4 w-4 shrink-0",
              isAllComplete ? "text-[#10B981]" : "text-[#A1A1AA]"
            )}
            aria-hidden="true"
          />
          <h3 className="text-[12px] font-semibold text-[#F4F4F5]">Subtasks</h3>
          <span
            className={cn(
              "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px] tabular-nums",
              isAllComplete
                ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                : "border-[#27272A] bg-[#0F0F10] text-[#F4F4F5]"
            )}
          >
            {completed}/{total}
          </span>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => setBreakdownOpen(true)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#27272A] bg-[#1E1E22] px-2.5 text-[11px] font-medium text-[#F4F4F5] transition-colors hover:border-[#FF6B00]/40 hover:bg-[#FF6B00]/10 cursor-pointer"
          >
            <Sparkles className="h-3 w-3 text-[#FF6B00]" aria-hidden="true" />
            <span>AI Breakdown</span>
          </button>
        )}
      </div>

      {/* Progress Bar */}
      {total > 0 && (
        <div className="flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#27272A]"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-200",
                isAllComplete ? "bg-[#10B981]" : "bg-[#FF6B00]"
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              isAllComplete ? "text-[#10B981]" : "text-[#A1A1AA]"
            )}
          >
            {percent}%
          </span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
        >
          {errorMessage}
        </div>
      )}

      {/* Checklist Rows */}
      {isLoading ? (
        <div className="space-y-2">
          <div className="h-10 animate-pulse rounded-lg bg-[#0F0F10]" />
          <div className="h-10 animate-pulse rounded-lg bg-[#0F0F10]" />
        </div>
      ) : total === 0 && !isAdding ? (
        <div className="rounded-lg border border-dashed border-[#27272A] bg-[#0F0F10]/50 px-4 py-4 text-center text-xs text-[#A1A1AA]">
          <p>
            No subtasks yet.
            {canWrite && " Break this task down into checkable steps."}
          </p>
          {canWrite && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setBreakdownOpen(true)}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#FF6B00]/30 bg-[#FF6B00]/10 px-2.5 text-[11px] font-medium text-[#FF6B00] transition-colors hover:bg-[#FF6B00]/20 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Generate with AI</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {subtasks.map((subtask) => {
            const isEditing = editingId === subtask.id;
            return (
              <div
                key={subtask.id}
                className="group flex items-start justify-between gap-2.5 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 transition-colors hover:border-[#3F3F46] hover:bg-[#1E1E22]"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={subtask.is_completed}
                    aria-label={
                      subtask.is_completed
                        ? `Mark "${subtask.title}" incomplete`
                        : `Mark "${subtask.title}" complete`
                    }
                    disabled={!canWrite}
                    onClick={() => handleToggle(subtask)}
                    className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                      subtask.is_completed
                        ? isAllComplete
                          ? "border-[#10B981] bg-[#10B981] text-[#0F0F10]"
                          : "border-[#FF6B00] bg-[#FF6B00] text-[#0F0F10]"
                        : "border-[#A1A1AA]/60 bg-[#0F0F10] hover:border-[#F4F4F5]",
                      canWrite ? "cursor-pointer" : "cursor-not-allowed opacity-70"
                    )}
                  >
                    {subtask.is_completed && (
                      <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                    )}
                  </button>

                  {isEditing ? (
                    <input
                      type="text"
                      autoFocus
                      maxLength={500}
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() => commitEdit(subtask)}
                      onKeyDown={(e) => handleEditKeyDown(subtask, e)}
                      className="w-full rounded border border-[#FF6B00] bg-[#161618] px-2 py-0.5 text-[13px] leading-[18px] text-[#F4F4F5] focus:outline-none"
                    />
                  ) : (
                    <span
                      onClick={() => startEditing(subtask)}
                      className={cn(
                        "break-words text-[13px] leading-[18px]",
                        subtask.is_completed
                          ? "text-[#A1A1AA] line-through"
                          : "text-[#F4F4F5]",
                        canWrite && "cursor-text"
                      )}
                    >
                      {subtask.title}
                    </span>
                  )}
                </div>

                {canWrite && (
                  <button
                    type="button"
                    aria-label={`Delete "${subtask.title}"`}
                    onClick={() => handleDelete(subtask.id)}
                    className="shrink-0 rounded p-0.5 text-[#A1A1AA] opacity-0 transition-all hover:bg-[#2D1219] hover:text-[#F43F5E] group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Add Row */}
      {canWrite &&
        (isAdding ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              maxLength={500}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={handleCreateKeyDown}
              placeholder="Add a subtask and press Enter..."
              aria-label="New subtask title"
              className="h-9 flex-1 rounded-lg border border-[#FF6B00] bg-[#0F0F10] px-3 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
            />
            <button
              type="button"
              onClick={handleCreate}
              disabled={!newTitle.trim() || createMutation.isPending}
              className="h-9 rounded-lg bg-[#FF6B00] px-3 text-[12px] font-semibold text-[#0F0F10] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#27272A] px-3 py-2 text-[12px] font-medium text-[#A1A1AA] transition-colors hover:border-[#A1A1AA]/60 hover:text-[#F4F4F5] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add subtask</span>
          </button>
        ))}

      {/* Task-Linked AI Breakdown Modal */}
      {canWrite && (
        <AiTaskBreakdownModal
          isOpen={isBreakdownOpen}
          onClose={() => setBreakdownOpen(false)}
          workspaceId={workspace.id}
          projectId={projectId}
          taskId={task.id}
          initialTitle={task.title}
          initialDescription={task.description ?? ""}
          onApplySubtasks={handleApplyAiSubtasks}
        />
      )}
    </section>
  );
}