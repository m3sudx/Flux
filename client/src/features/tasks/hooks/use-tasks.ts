"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSubtask,
  createTask,
  deleteSubtask,
  deleteTask,
  getProjectTasks,
  getTaskSubtasks,
  updateSubtask,
  updateTask,
} from "../api/tasks.api";
import type {
  CreateSubtaskDto,
  CreateTaskDto,
  Task,
  TaskSubtask,
  UpdateSubtaskDto,
  UpdateTaskDto,
} from "../types/task.types";

export const taskKeys = {
  all: (projectId: string) => ["tasks", projectId] as const,
  detail: (taskId: string) => ["task", taskId] as const,
  subtasks: (taskId: string) => ["task", taskId, "subtasks"] as const,
};

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: taskKeys.all(projectId),
    queryFn: () => getProjectTasks(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateTaskDto) => createTask(projectId, dto),
    onSuccess: (created) => {
      queryClient.setQueryData<Task[]>(taskKeys.all(projectId), (prev) => {
        if (!prev) return [created];
        return [...prev, created];
      });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}

export function useUpdateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      dto,
    }: {
      taskId: string;
      dto: UpdateTaskDto;
    }) => updateTask(taskId, dto),
    onMutate: async ({ taskId, dto }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all(projectId) });

      const previousTasks = queryClient.getQueryData<Task[]>(
        taskKeys.all(projectId)
      );

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.all(projectId),
          previousTasks.map((task) => {
            if (task.id !== taskId) return task;
            return {
              ...task,
              ...(dto.title !== undefined ? { title: dto.title } : {}),
              ...(dto.description !== undefined
                ? { description: dto.description }
                : {}),
              ...(dto.status !== undefined ? { status: dto.status } : {}),
              ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
              ...(dto.position !== undefined ? { position: dto.position } : {}),
              ...(dto.assignee_id !== undefined
                ? { assignee_id: dto.assignee_id }
                : {}),
              ...(dto.due_date !== undefined ? { due_date: dto.due_date } : {}),
              updated_at: new Date().toISOString(),
            };
          })
        );
      }

      return { previousTasks };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.all(projectId),
          context.previousTasks
        );
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
      queryClient.invalidateQueries({
        queryKey: taskKeys.detail(variables.taskId),
      });
    },
  });
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all(projectId) });
      const previousTasks = queryClient.getQueryData<Task[]>(
        taskKeys.all(projectId)
      );

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.all(projectId),
          previousTasks.filter((task) => task.id !== taskId)
        );
      }

      return { previousTasks };
    },
    onError: (_err, _taskId, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.all(projectId),
          context.previousTasks
        );
      }
    },
    onSettled: (_data, _error, taskId) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(taskId) });
      queryClient.removeQueries({ queryKey: taskKeys.subtasks(taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}

function syncTaskSubtaskCounts(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId: string,
  taskId: string,
  subtasks: TaskSubtask[]
) {
  const total = subtasks.length;
  const completed = subtasks.filter((s) => s.is_completed).length;

  queryClient.setQueryData<Task[]>(taskKeys.all(projectId), (prev) => {
    if (!prev) return prev;
    return prev.map((task) =>
      task.id === taskId
        ? {
            ...task,
            subtask_count: total,
            completed_subtask_count: completed,
          }
        : task
    );
  });
}

export function useTaskSubtasks(workspaceId: string, taskId: string) {
  return useQuery({
    queryKey: taskKeys.subtasks(taskId),
    queryFn: () => getTaskSubtasks(workspaceId, taskId),
    enabled: Boolean(workspaceId) && Boolean(taskId),
  });
}

export function useCreateSubtask(
  workspaceId: string,
  projectId: string,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateSubtaskDto) =>
      createSubtask(workspaceId, taskId, dto),
    onSuccess: (created) => {
      const next = [
        ...(queryClient.getQueryData<TaskSubtask[]>(
          taskKeys.subtasks(taskId)
        ) ?? []),
        created,
      ];
      queryClient.setQueryData<TaskSubtask[]>(taskKeys.subtasks(taskId), next);
      syncTaskSubtaskCounts(queryClient, projectId, taskId, next);
      queryClient.invalidateQueries({ queryKey: taskKeys.subtasks(taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}

export function useUpdateSubtask(
  workspaceId: string,
  projectId: string,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subtaskId,
      dto,
    }: {
      subtaskId: string;
      dto: UpdateSubtaskDto;
    }) => updateSubtask(workspaceId, taskId, subtaskId, dto),
    onMutate: async ({ subtaskId, dto }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.subtasks(taskId) });
      const previous = queryClient.getQueryData<TaskSubtask[]>(
        taskKeys.subtasks(taskId)
      );

      if (previous) {
        const next = previous.map((subtask) =>
          subtask.id === subtaskId ? { ...subtask, ...dto } : subtask
        );
        queryClient.setQueryData<TaskSubtask[]>(taskKeys.subtasks(taskId), next);
        syncTaskSubtaskCounts(queryClient, projectId, taskId, next);
      }

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData<TaskSubtask[]>(
          taskKeys.subtasks(taskId),
          context.previous
        );
        syncTaskSubtaskCounts(queryClient, projectId, taskId, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.subtasks(taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}

export function useDeleteSubtask(
  workspaceId: string,
  projectId: string,
  taskId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subtaskId: string) =>
      deleteSubtask(workspaceId, taskId, subtaskId),
    onMutate: async (subtaskId) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.subtasks(taskId) });
      const previous = queryClient.getQueryData<TaskSubtask[]>(
        taskKeys.subtasks(taskId)
      );

      if (previous) {
        const next = previous.filter((subtask) => subtask.id !== subtaskId);
        queryClient.setQueryData<TaskSubtask[]>(taskKeys.subtasks(taskId), next);
        syncTaskSubtaskCounts(queryClient, projectId, taskId, next);
      }

      return { previous };
    },
    onError: (_err, _subtaskId, context) => {
      if (context?.previous) {
        queryClient.setQueryData<TaskSubtask[]>(
          taskKeys.subtasks(taskId),
          context.previous
        );
        syncTaskSubtaskCounts(queryClient, projectId, taskId, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.subtasks(taskId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}
