"use client";

import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import {
  TASK_COLUMNS,
  TASK_PRIORITY_META,
  type Task,
} from "../types/task.types";
import {
  formatTaskDueDate,
  getAssigneeInitials,
  getAssigneeName,
  isTaskOverdue,
} from "./TaskCard";
import { TaskSubtaskBadge } from "./TaskSubtaskBadge";

interface TaskListViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

const COLUMN_MAP = Object.fromEntries(
  TASK_COLUMNS.map((col) => [col.id, col])
) as Record<Task["status"], (typeof TASK_COLUMNS)[number]>;

const STATUS_ORDER: Record<Task["status"], number> = {
  todo: 0,
  in_progress: 1,
  in_review: 2,
  done: 3,
};

export function TaskListView({ tasks, onSelectTask }: TaskListViewProps) {
  const sortedTasks = [...tasks].sort((a, b) => {
    const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (statusDiff !== 0) return statusDiff;
    return a.position - b.position;
  });

  if (sortedTasks.length === 0) {
    return (
      <div className="rounded-[12px] border border-dashed border-[#27272A] bg-[#161618]/50 p-10 text-center text-sm text-[#A1A1AA]">
        No tasks match the current filters.
      </div>
    );
  }

  return (
    <section
      aria-label="List View"
      className="overflow-hidden rounded-[12px] border border-[#27272A] bg-[#161618]"
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#27272A] bg-[#161618]">
              <th className="px-4 py-3 font-mono text-[11px] font-medium uppercase text-[#A1A1AA]">
                Task Title
              </th>
              <th className="px-4 py-3 font-mono text-[11px] font-medium uppercase text-[#A1A1AA]">
                Status
              </th>
              <th className="px-4 py-3 font-mono text-[11px] font-medium uppercase text-[#A1A1AA]">
                Priority
              </th>
              <th className="px-4 py-3 font-mono text-[11px] font-medium uppercase text-[#A1A1AA]">
                Assignee
              </th>
              <th className="px-4 py-3 text-right font-mono text-[11px] font-medium uppercase text-[#A1A1AA]">
                Due Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272A]">
            {sortedTasks.map((task) => {
              const col = COLUMN_MAP[task.status];
              const priorityMeta = TASK_PRIORITY_META[task.priority];
              const dueLabel = formatTaskDueDate(task.due_date);
              const overdue = isTaskOverdue(task);
              const assigneeName = getAssigneeName(task.assignee);
              const assigneeInitials = getAssigneeInitials(task.assignee);

              return (
                <tr
                  key={task.id}
                  tabIndex={0}
                  onClick={() => onSelectTask(task)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectTask(task);
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-[#1E1E22] focus-visible:bg-[#1E1E22] focus-visible:outline-none"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn("h-2 w-2 shrink-0 rounded-full", col.dotClass)}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[14px] text-[#F4F4F5]">
                        {task.title}
                      </span>
                      <TaskSubtaskBadge
                        completed={task.completed_subtask_count ?? 0}
                        total={task.subtask_count ?? 0}
                      />
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#0F0F10] px-2 py-0.5 text-[11px] font-medium text-[#F4F4F5] whitespace-nowrap">
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", col.dotClass)}
                        aria-hidden="true"
                      />
                      {col.label}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px]",
                        priorityMeta.badgeClass
                      )}
                    >
                      {priorityMeta.label}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={task.assignee?.avatar_url}
                        name={task.assignee?.full_name}
                        email={task.assignee?.email}
                        title={assigneeName}
                        fallbackText={task.assignee ? undefined : assigneeInitials}
                        size="sm"
                        className="bg-[#0F0F10]"
                      />
                      <span className="text-[13px] text-[#A1A1AA] whitespace-nowrap">
                        {assigneeName}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <span
                      className={cn(
                        "font-mono text-[12px] tabular-nums whitespace-nowrap",
                        overdue ? "text-[#F43F5E]" : "text-[#A1A1AA]"
                      )}
                    >
                      {dueLabel ?? "—"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
