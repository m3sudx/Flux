"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTask,
  deleteTask,
  getProjectTasks,
  updateTask,
} from "../api/tasks.api";
import type {
  CreateTaskDto,
  Task,
  UpdateTaskDto,
} from "../types/task.types";

export const taskKeys = {
  all: (projectId: string) => ["tasks", projectId] as const,
  detail: (taskId: string) => ["task", taskId] as const,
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
      queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}
