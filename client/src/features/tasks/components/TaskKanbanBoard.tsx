"use client";

import { useState, type DragEvent } from "react";
import { TASK_COLUMNS, type Task, type TaskStatus } from "../types/task.types";
import { TaskKanbanColumn } from "./TaskKanbanColumn";

interface TaskKanbanBoardProps {
  tasks: Task[];
  canWrite: boolean;
  onSelectTask: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus, nextPosition: number) => void;
}

export function TaskKanbanBoard({
  tasks,
  canWrite,
  onSelectTask,
  onAddTask,
  onMoveTask,
}: TaskKanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const handleDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
  };

  const handleDrop = (targetStatus: TaskStatus, e: DragEvent<HTMLElement>) => {
    const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
    setDraggedTaskId(null);
    if (!taskId) return;

    const movingTask = tasks.find((t) => t.id === taskId);
    if (!movingTask || movingTask.status === targetStatus) return;

    const targetColumnTasks = tasks.filter((t) => t.status === targetStatus);
    const maxPos = targetColumnTasks.reduce(
      (max, t) => (t.position > max ? t.position : max),
      -1
    );
    const nextPosition = maxPos + 1;

    onMoveTask(taskId, targetStatus, nextPosition);
  };

  return (
    <div
      aria-label="Kanban Board View"
      className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {TASK_COLUMNS.map((column) => {
        const colTasks = tasks
          .filter((t) => t.status === column.id)
          .sort((a, b) => a.position - b.position);

        return (
          <TaskKanbanColumn
            key={column.id}
            column={column}
            tasks={colTasks}
            canWrite={canWrite}
            onSelectTask={onSelectTask}
            onAddTask={onAddTask}
            onDragStartTask={handleDragStart}
            onDragEndTask={handleDragEnd}
            onDropTask={handleDrop}
          />
        );
      })}
    </div>
  );
}
