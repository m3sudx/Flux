"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { Modal } from "@/components/ui/Modal";
import { AiTaskDraftPanel } from "@/features/ai/components/AiTaskDraftPanel";
import type { DraftTaskResult } from "@/features/ai/types/ai.types";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
import { useProjectDetail } from "@/features/projects/hooks/use-projects";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { createSubtask } from "../api/tasks.api";
import { useCreateTask } from "../hooks/use-tasks";
import type { TaskPriority, TaskStatus } from "../types/task.types";

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  defaultStatus?: TaskStatus;
}

export function CreateTaskModal({
  open,
  onClose,
  projectId,
  defaultStatus = "todo",
}: CreateTaskModalProps) {
  const { workspace } = useWorkspace();
  const { data: project } = useProjectDetail(projectId);
  const { data: members } = useWorkspaceMembers(workspace.id);
  const createMutation = useCreateTask(projectId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueDateError, setDueDateError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [preAiSnapshot, setPreAiSnapshot] = useState<{
    title: string;
    description: string;
    priority: TaskPriority;
  } | null>(null);
  const [pendingSubtasks, setPendingSubtasks] = useState<string[]>([]);
  const [isCreatingSubtasks, setIsCreatingSubtasks] = useState(false);
  const [createdTaskId, setCreatedTaskId] = useState<string | null>(null);

  const isSubmitting = createMutation.isPending || isCreatingSubtasks;

  const projectContext = [project?.name, project?.description]
    .filter(Boolean)
    .join(" — ");

  const resetAndClose = () => {
    setTitle("");
    setDescription("");
    setStatus(defaultStatus);
    setPriority("medium");
    setAssigneeId("");
    setDueDate("");
    setDueDateError(null);
    setErrorMessage(null);
    setPreAiSnapshot(null);
    setPendingSubtasks([]);
    setIsCreatingSubtasks(false);
    setCreatedTaskId(null);
    onClose();
  };

  function handleApplyDraft(draft: DraftTaskResult, selectedSubtasks: string[]) {
    setPreAiSnapshot((prev) => prev ?? { title, description, priority });

    if (draft.title) setTitle(draft.title);
    if (draft.description) setDescription(draft.description);
    if (draft.priority) setPriority(draft.priority);
    setPendingSubtasks(selectedSubtasks);
  }

  function handleRevertDraft() {
    if (preAiSnapshot) {
      setTitle(preAiSnapshot.title);
      setDescription(preAiSnapshot.description);
      setPriority(preAiSnapshot.priority);
    }
    setPreAiSnapshot(null);
    setPendingSubtasks([]);
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (createdTaskId) return;

    setErrorMessage(null);
    setDueDateError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Task title is required.");
      return;
    }

    if (!dueDate || Number.isNaN(new Date(dueDate).getTime())) {
      setDueDateError("Please select a due date and time.");
      return;
    }

    try {
      const createdTask = await createMutation.mutateAsync({
        title: trimmedTitle,
        description: description.trim() || null,
        status,
        priority,
        assignee_id: assigneeId || null,
        due_date: dueDate,
      });

      const nextTaskId = (createdTask as { id?: string } | undefined)?.id;

      if (nextTaskId && pendingSubtasks.length > 0) {
        setIsCreatingSubtasks(true);
        const failedSubtasks: string[] = [];

        for (let i = 0; i < pendingSubtasks.length; i += 1) {
          try {
            await createSubtask(workspace.id, nextTaskId, {
              title: pendingSubtasks[i],
              position: i,
            });
          } catch {
            failedSubtasks.push(pendingSubtasks[i]);
          }
        }

        setIsCreatingSubtasks(false);

        if (failedSubtasks.length > 0) {
          setCreatedTaskId(nextTaskId);
          setErrorMessage(
            `Task was created, but ${failedSubtasks.length} suggested ${
              failedSubtasks.length === 1 ? "subtask" : "subtasks"
            } could not be saved. Close this dialog and add them from the task drawer.`
          );
          return;
        }
      }

      resetAndClose();
    } catch (err) {
      setIsCreatingSubtasks(false);
      const message =
        err instanceof Error ? err.message : "Unable to create task.";
      setErrorMessage(message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Create Task"
      maxWidthClass="max-w-[560px]"
    >
      {/* Constrain form height so the modal header and footer stay in view */}
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[calc(100vh-9rem)] flex-col"
      >
        {/* Scrollable Fields Area (`px-0.5` keeps focus rings from clipping) */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-0.5 pb-4 pr-1.5">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          <AiTaskDraftPanel
            workspaceId={workspace.id}
            projectId={projectId}
            projectContext={projectContext || undefined}
            disabled={isSubmitting || Boolean(createdTaskId)}
            onApplyDraft={handleApplyDraft}
            onSuggestedSubtasksChange={setPendingSubtasks}
            onRevertDraft={handleRevertDraft}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-task-title"
              className="text-xs font-medium text-[#A1A1AA]"
            >
              Title <span className="text-[#FF6B00]">*</span>
            </label>
            <input
              id="new-task-title"
              type="text"
              required
              maxLength={200}
              disabled={isSubmitting || Boolean(createdTaskId)}
              placeholder="e.g. Implement Redis token bucket rate limiter"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-task-desc"
              className="text-xs font-medium text-[#A1A1AA]"
            >
              Description
            </label>
            <textarea
              id="new-task-desc"
              rows={3}
              maxLength={10000}
              disabled={isSubmitting || Boolean(createdTaskId)}
              placeholder="Optional implementation notes, endpoints, or acceptance criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-task-status"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Status
              </label>
              <select
                id="new-task-status"
                value={status}
                disabled={isSubmitting || Boolean(createdTaskId)}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-task-due"
              className="text-xs font-medium text-[#A1A1AA]"
            >
              Due Date &amp; Time <span className="text-[#FF6B00]">*</span>
            </label>
            <DateTimePicker
              id="new-task-due"
              required
              value={dueDate}
              error={dueDateError}
              onChange={(nextValue) => {
                setDueDate(nextValue);
                if (nextValue) setDueDateError(null);
              }}
              align="end"
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-task-priority"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Priority
              </label>
              <select
                id="new-task-priority"
                value={priority}
                disabled={isSubmitting || Boolean(createdTaskId)}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-task-assignee"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Assignee
              </label>
              <select
                id="new-task-assignee"
                value={assigneeId}
                disabled={isSubmitting || Boolean(createdTaskId)}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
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
                htmlFor="new-task-due"
                className="text-xs font-medium text-[#A1A1AA]"
              >
                Due Date
              </label>
              <input
                id="new-task-due"
                type="date"
                value={dueDate}
                disabled={isSubmitting || Boolean(createdTaskId)}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 font-mono text-[12px] text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {/* Pinned Footer — always visible at the bottom */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#27272A] pt-3">
          {createdTaskId ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={resetAndClose}
            >
              Close
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={resetAndClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
              >
                {pendingSubtasks.length > 0
                  ? `Create Task & ${pendingSubtasks.length} ${
                      pendingSubtasks.length === 1 ? "Subtask" : "Subtasks"
                    }`
                  : "Create Task"}
              </Button>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
}