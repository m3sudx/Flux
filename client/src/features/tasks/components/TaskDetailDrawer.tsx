"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Trash2, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
import { useDeleteTask, useUpdateTask } from "../hooks/use-tasks";
import {
  TASK_COLUMNS,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskDto,
} from "../types/task.types";
import { TaskSubtasksSection } from "./TaskSubtasksSection";

interface TaskDetailDrawerProps {
  task: Task | null;
  projectId: string;
  onClose: () => void;
  commentsSlot?: ReactNode;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const COLUMN_MAP = Object.fromEntries(
  TASK_COLUMNS.map((col) => [col.id, col])
) as Record<TaskStatus, (typeof TASK_COLUMNS)[number]>;

export function TaskDetailDrawer({
  task,
  projectId,
  onClose,
  commentsSlot,
}: TaskDetailDrawerProps) {
  const { workspace, role } = useWorkspace();
  const { data: members } = useWorkspaceMembers(workspace.id);
  const updateMutation = useUpdateTask(projectId);
  const deleteMutation = useDeleteTask(projectId);

  const canWrite = role !== "viewer";

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  useEffect(() => {
    if (!task || isBreakdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, isBreakdownOpen, onClose]);

  if (!task) return null;

  const col = COLUMN_MAP[task.status];
  const shortId = task.id.slice(0, 8).toUpperCase();
  const hasTextChanges =
    title.trim() !== task.title ||
    (description.trim() || null) !== (task.description ?? null);

  const commitUpdate = async (dto: UpdateTaskDto) => {
    if (!canWrite) return;
    setErrorMessage(null);
    try {
      await updateMutation.mutateAsync({ taskId: task.id, dto });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update task."
      );
    }
  };

  const handleSaveText = async () => {
    if (!canWrite) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Task title cannot be empty.");
      setTitle(task.title);
      return;
    }

    const dto: UpdateTaskDto = {};
    if (trimmedTitle !== task.title) dto.title = trimmedTitle;
    const normalizedDesc = description.trim() || null;
    if (normalizedDesc !== (task.description ?? null)) {
      dto.description = normalizedDesc;
    }

    if (Object.keys(dto).length === 0) return;
    await commitUpdate(dto);
  };

  const handleDelete = async () => {
    if (!canWrite) return;
    setErrorMessage(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      setConfirmDelete(false);
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to delete task."
      );
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-task-id"
        className="relative z-10 flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l border-[#27272A] bg-[#161618] shadow-2xl"
      >
        {/* Drawer Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#27272A] bg-[#161618] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span
              id="drawer-task-id"
              className="rounded border border-[#27272A] bg-[#0F0F10] px-2 py-0.5 font-mono text-[11px] font-medium text-[#A1A1AA] tabular-nums"
            >
              {shortId}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#1E1E22] px-2 py-0.5 text-[11px] font-medium text-[#F4F4F5]">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", col.dotClass)}
                aria-hidden="true"
              />
              <span>{col.label}</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            {canWrite && (
              <button
                type="button"
                aria-label="Delete task"
                onClick={() => setConfirmDelete((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#2D1219] hover:text-[#F43F5E] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              aria-label="Close task detail drawer"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#1E1E22] hover:text-[#F4F4F5] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Drawer Body */}
        <div className="flex flex-1 flex-col gap-6 p-6">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          {canWrite && confirmDelete && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3">
              <span className="text-xs text-rose-200">
                Permanently delete this task?
              </span>
              <div className="flex items-center gap-2">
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
            </div>
          )}

          {/* Inline Editable Title & Description */}
          <div className="flex flex-col gap-3">
            {canWrite ? (
              <>
                <input
                  type="text"
                  aria-label="Task title"
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleSaveText}
                  className="-mx-2 w-[calc(100%+1rem)] rounded-lg border border-transparent bg-transparent px-2 py-1 text-[18px] font-semibold leading-[24px] tracking-[-0.3px] text-[#F4F4F5] transition-colors hover:border-[#27272A] focus:border-[#FF6B00] focus:bg-[#0F0F10] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
                />
                <textarea
                  rows={4}
                  aria-label="Task description"
                  maxLength={10000}
                  placeholder="Add a detailed specification or acceptance criteria..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={handleSaveText}
                  className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
                />
                {hasTextChanges && (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={updateMutation.isPending}
                      onClick={handleSaveText}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="text-[18px] font-semibold leading-[24px] tracking-[-0.3px] text-[#F4F4F5]">
                  {task.title}
                </h2>
                <p className="rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 text-[13px] leading-[18px] text-[#A1A1AA]">
                  {task.description || "No description provided."}
                </p>
              </>
            )}
          </div>

          {/* 2x2 Property Controls */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#27272A] pt-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="drawer-status-select"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Status
              </label>
              <select
                id="drawer-status-select"
                value={task.status}
                disabled={!canWrite}
                onChange={(e) =>
                  commitUpdate({ status: e.target.value as TaskStatus })
                }
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="drawer-priority-select"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Priority
              </label>
              <select
                id="drawer-priority-select"
                value={task.priority}
                disabled={!canWrite}
                onChange={(e) =>
                  commitUpdate({ priority: e.target.value as TaskPriority })
                }
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="drawer-assignee-select"
                  className="text-xs font-medium text-[#A1A1AA]"
                >
                  Assignee
                </label>
                {task.assignee && (
                  <Avatar
                    src={task.assignee.avatar_url}
                    name={task.assignee.full_name}
                    email={task.assignee.email}
                    size="xs"
                  />
                )}
              </div>
              <select
                id="drawer-assignee-select"
                value={task.assignee_id ?? ""}
                disabled={!canWrite}
                onChange={(e) =>
                  commitUpdate({ assignee_id: e.target.value || null })
                }
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">Unassigned</option>
                {members?.map((member) => {
                  const label =
                    member.profile.full_name?.trim() || member.profile.email;
                  return (
                    <option key={member.user_id} value={member.user_id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="drawer-due-input"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Due Date
              </label>
              <input
                id="drawer-due-input"
                type="date"
                value={toDateInputValue(task.due_date)}
                disabled={!canWrite}
                onChange={(e) =>
                  commitUpdate({ due_date: e.target.value || null })
                }
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 font-mono text-[12px] text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          {/* Subtasks Checklist Section */}
          <TaskSubtasksSection
            task={task}
            projectId={projectId}
            onBreakdownOpenChange={setIsBreakdownOpen}
          />

          {/* Dedicated Extensible Comments Mount Slot */}
          <section
            aria-label="Activity and comments"
            className="flex flex-col gap-3 border-t border-[#27272A] pt-5"
          >
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              ACTIVITY &amp; COMMENTS
            </h3>
            {commentsSlot ?? (
              <div className="rounded-lg border border-dashed border-[#27272A] bg-[#0F0F10]/60 px-4 py-6 text-center text-xs text-[#A1A1AA]">
                Comments will appear here once enabled.
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}