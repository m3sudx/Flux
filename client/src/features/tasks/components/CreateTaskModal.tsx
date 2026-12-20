"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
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
  const { data: members } = useWorkspaceMembers(workspace.id);
  const createMutation = useCreateTask(projectId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetAndClose = () => {
    setTitle("");
    setDescription("");
    setStatus(defaultStatus);
    setPriority("medium");
    setAssigneeId("");
    setDueDate("");
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Task title is required.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        title: trimmedTitle,
        description: description.trim() || null,
        status,
        priority,
        assignee_id: assigneeId || null,
        due_date: dueDate || null,
      });
      resetAndClose();
    } catch (err) {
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
      maxWidthClass="max-w-[460px]"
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
            placeholder="e.g. Implement Redis token bucket rate limiter"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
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
            placeholder="Optional implementation notes, endpoints, or acceptance criteria..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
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
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Done</option>
            </select>
          </div>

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
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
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
              onChange={(e) => setAssigneeId(e.target.value)}
              className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 text-[12px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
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
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-2.5 font-mono text-[12px] text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#27272A] pt-3">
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
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
