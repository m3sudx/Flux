"use client";

import type { DragEvent } from "react";
import { Calendar, GripVertical } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import {
  TASK_PRIORITY_META,
  type Task,
  type TaskAssignee,
} from "../types/task.types";
import { TaskSubtaskBadge } from "./TaskSubtaskBadge";

export function formatTaskDueDate(dueDate: string | null): string | null {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function isTaskOverdue(task: Task): boolean {
  if (!task.due_date || task.status === "done") return false;
  const due = new Date(task.due_date);
  if (Number.isNaN(due.getTime())) return false;
  const endOfDueDay = new Date(due);
  endOfDueDay.setHours(23, 59, 59, 999);
  return endOfDueDay.getTime() < Date.now();
}

export function getAssigneeName(assignee: TaskAssignee | null): string {
  if (!assignee) return "Unassigned";
  return assignee.full_name?.trim() || assignee.email || "Member";
}

export function getAssigneeInitials(assignee: TaskAssignee | null): string {
  if (!assignee) return "—";
  const source = assignee.full_name?.trim() || assignee.email.split("@")[0] || "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

interface TaskCardProps {
  task: Task;
  canWrite: boolean;
  onSelect: (task: Task) => void;
  onDragStart?: (taskId: string, e: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}

export function TaskCard({
  task,
  canWrite,
  onSelect,
  onDragStart,
  onDragEnd,
}: TaskCardProps) {
  const priorityMeta = TASK_PRIORITY_META[task.priority];
  const dueLabel = formatTaskDueDate(task.due_date);
  const overdue = isTaskOverdue(task);
  const assigneeName = getAssigneeName(task.assignee);
  const assigneeInitials = getAssigneeInitials(task.assignee);

  return (
    <article
      draggable={canWrite}
      tabIndex={0}
      role="button"
      aria-label={task.title}
      onDragStart={(e) => {
        if (!canWrite) return;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", task.id);
        onDragStart?.(task.id, e);
      }}
      onDragEnd={() => onDragEnd?.()}
      onClick={() => onSelect(task)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(task);
        }
      }}
      className={cn(
        "group flex flex-col gap-2.5 rounded-[10px] border border-[#27272A] bg-[#161618] p-3.5 transition-colors hover:border-[#3F3F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] cursor-pointer",
        canWrite && "active:cursor-grabbing"
      )}
    >
      {/* Top Row: Priority badge + drag handle */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px]",
            priorityMeta.badgeClass
          )}
        >
          {priorityMeta.label}
        </span>

        {canWrite && (
          <GripVertical
            className="h-3.5 w-3.5 text-[#A1A1AA] opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Title + optional 1-line description */}
      <div className="flex flex-col gap-1">
        <h3 className="line-clamp-2 text-[14px] font-medium leading-[20px] text-[#F4F4F5]">
          {task.title}
        </h3>
        {task.description && (
          <p className="truncate text-[13px] leading-[18px] text-[#A1A1AA]">
            {task.description}
          </p>
        )}
      </div>

      {/* Footer: Due date / Subtask badge + Assignee avatar */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex min-w-0 items-center gap-2">
          <TaskSubtaskBadge
            completed={task.completed_subtask_count ?? 0}
            total={task.subtask_count ?? 0}
          />
          {dueLabel && (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-mono text-[11px] tabular-nums",
                overdue ? "text-[#F43F5E]" : "text-[#A1A1AA]"
              )}
            >
              <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{dueLabel}</span>
            </span>
          )}
        </div>

        <Avatar
          src={task.assignee?.avatar_url}
          name={task.assignee?.full_name}
          email={task.assignee?.email}
          title={assigneeName}
          fallbackText={task.assignee ? undefined : assigneeInitials}
          size="sm"
          className="bg-[#1E1E22]"
        />
      </div>
    </article>
  );
}
