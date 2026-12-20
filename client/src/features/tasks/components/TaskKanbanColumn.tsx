"use client";

import { useState, type DragEvent } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Task, TaskColumnConfig, TaskStatus } from "../types/task.types";
import { TaskCard } from "./TaskCard";

interface TaskKanbanColumnProps {
  column: TaskColumnConfig;
  tasks: Task[];
  canWrite: boolean;
  onSelectTask: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
  onDragStartTask: (taskId: string, e: DragEvent<HTMLElement>) => void;
  onDragEndTask: () => void;
  onDropTask: (targetStatus: TaskStatus, e: DragEvent<HTMLElement>) => void;
}

export function TaskKanbanColumn({
  column,
  tasks,
  canWrite,
  onSelectTask,
  onAddTask,
  onDragStartTask,
  onDragEndTask,
  onDropTask,
}: TaskKanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    if (!canWrite) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!canWrite) return;
    onDropTask(column.id, e);
  };

  return (
    <section
      aria-label={`${column.label} column`}
      data-status={column.id}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-2 transition-colors",
        isDragOver
          ? "border-dashed border-[#FF6B00]/60 bg-[#161618]/80"
          : "border-transparent"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 py-0.5">
        <div className="flex items-center gap-2">
          <span
            className={cn("h-2 w-2 rounded-full", column.dotClass)}
            aria-hidden="true"
          />
          <h2 className="text-[14px] font-medium text-[#F4F4F5]">
            {column.label}
          </h2>
          <span className="inline-flex items-center rounded border border-[#27272A] bg-[#1C1C1F] px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px] text-[#A1A1AA] tabular-nums">
            {tasks.length}
          </span>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => onAddTask(column.id)}
            aria-label={`Quick add task to ${column.label}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Cards Container */}
      <div className="flex min-h-[140px] flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-[10px] border border-dashed border-[#27272A]/70 px-3 py-6 text-center text-xs text-[#A1A1AA]/70">
            No tasks in {column.label}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              canWrite={canWrite}
              onSelect={onSelectTask}
              onDragStart={onDragStartTask}
              onDragEnd={onDragEndTask}
            />
          ))
        )}
      </div>
    </section>
  );
}
