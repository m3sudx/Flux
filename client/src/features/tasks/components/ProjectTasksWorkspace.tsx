"use client";

import { useMemo, useState, type ReactNode } from "react";
import { TaskCommentsSection } from "@/features/comments/components/TaskCommentsSection";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useProjectTasks, useUpdateTask } from "../hooks/use-tasks";
import type {
  Task,
  TaskAssignee,
  TaskFilters,
  TaskStatus,
  TaskViewMode,
} from "../types/task.types";
import { CreateTaskModal } from "./CreateTaskModal";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { TaskKanbanBoard } from "./TaskKanbanBoard";
import { TaskListView } from "./TaskListView";
import { TaskToolbar } from "./TaskToolbar";

interface ProjectTasksWorkspaceProps {
  projectId: string;
  activeView?: TaskViewMode;
  onViewChange?: (view: TaskViewMode) => void;
  commentsSlot?: (task: Task) => ReactNode;
  currentUserId?: string | null;
}

const DEFAULT_FILTERS: TaskFilters = {
  search: "",
  priority: "all",
  assigneeId: "all",
};

export function ProjectTasksWorkspace({
  projectId,
  activeView: controlledView,
  onViewChange: controlledOnViewChange,
  commentsSlot,
  currentUserId = null,
}: ProjectTasksWorkspaceProps) {
  const { workspace, role } = useWorkspace();
  const canWrite = role !== "viewer";

  const { data: rawTasks, isLoading, isError } = useProjectTasks(projectId);
  const { data: members } = useWorkspaceMembers(workspace.id);
  const updateTaskMutation = useUpdateTask(projectId);

  const [internalView, setInternalView] = useState<TaskViewMode>("board");
  const activeView = controlledView ?? internalView;
  const setActiveView = controlledOnViewChange ?? setInternalView;

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>("todo");

  // Enrich task.assignee from the cached workspace members list when the
  // server returns only assignee_id without a nested profile join.
  const enrichedTasks = useMemo<Task[]>(() => {
    if (!rawTasks) return [];
    const memberMap = new Map<string, TaskAssignee>();
    members?.forEach((member) => {
      memberMap.set(member.user_id, {
        id: member.profile.id || member.user_id,
        full_name: member.profile.full_name,
        email: member.profile.email,
        avatar_url: member.profile.avatar_url,
      });
    });

    return rawTasks.map((task) => {
      if (task.assignee) return task;
      if (task.assignee_id && memberMap.has(task.assignee_id)) {
        return {
          ...task,
          assignee: memberMap.get(task.assignee_id) ?? null,
        };
      }
      return task;
    });
  }, [rawTasks, members]);

  const filteredTasks = useMemo<Task[]>(() => {
    const q = filters.search.trim().toLowerCase();
    return enrichedTasks.filter((task) => {
      const matchesSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        (task.description?.toLowerCase().includes(q) ?? false);
      const matchesPriority =
        filters.priority === "all" || task.priority === filters.priority;
      const matchesAssignee =
        filters.assigneeId === "all" ||
        (filters.assigneeId === "unassigned"
          ? !task.assignee_id
          : task.assignee_id === filters.assigneeId);

      return matchesSearch && matchesPriority && matchesAssignee;
    });
  }, [enrichedTasks, filters]);

  const selectedTask = useMemo(
    () => enrichedTasks.find((t) => t.id === selectedTaskId) ?? null,
    [enrichedTasks, selectedTaskId]
  );

  const handleOpenCreate = (status: TaskStatus = "todo") => {
    if (!canWrite) return;
    setCreateDefaultStatus(status);
    setCreateOpen(true);
  };

  const handleMoveTask = (
    taskId: string,
    nextStatus: TaskStatus,
    nextPosition: number
  ) => {
    if (!canWrite) return;
    updateTaskMutation.mutate({
      taskId,
      dto: { status: nextStatus, position: nextPosition },
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-5 p-6 lg:px-8">
      <TaskToolbar
        filters={filters}
        onFiltersChange={setFilters}
        activeView={activeView}
        onViewChange={setActiveView}
        onCreateClick={() => handleOpenCreate("todo")}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((colIdx) => (
            <div key={colIdx} className="flex flex-col gap-3">
              <div className="h-6 w-28 animate-pulse rounded bg-[#1C1C1F]" />
              <div className="h-28 animate-pulse rounded-[10px] border border-[#27272A] bg-[#161618]" />
              <div className="h-28 animate-pulse rounded-[10px] border border-[#27272A] bg-[#161618]" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-[12px] border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-300"
        >
          Failed to load project tasks. Please refresh and try again.
        </div>
      ) : activeView === "board" ? (
        <TaskKanbanBoard
          tasks={filteredTasks}
          canWrite={canWrite}
          onSelectTask={(task) => setSelectedTaskId(task.id)}
          onAddTask={handleOpenCreate}
          onMoveTask={handleMoveTask}
        />
      ) : (
        <TaskListView
          tasks={filteredTasks}
          onSelectTask={(task) => setSelectedTaskId(task.id)}
        />
      )}

      {canWrite && (
        <CreateTaskModal
          key={`${projectId}-${createDefaultStatus}-${createOpen}`}
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          projectId={projectId}
          defaultStatus={createDefaultStatus}
        />
      )}

      <TaskDetailDrawer
        key={selectedTask?.id ?? "closed"}
        task={selectedTask}
        projectId={projectId}
        onClose={() => setSelectedTaskId(null)}
        commentsSlot={
          selectedTask
            ? commentsSlot
              ? commentsSlot(selectedTask)
              : (
                <TaskCommentsSection
                  taskId={selectedTask.id}
                  currentUserId={currentUserId}
                />
              )
            : undefined
        }
      />
    </div>
  );
}