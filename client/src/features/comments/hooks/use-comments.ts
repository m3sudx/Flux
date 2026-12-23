"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createComment,
  deleteComment,
  getTaskComments,
  updateComment,
} from "../api/comments.api";
import type {
  CreateCommentDto,
  TaskComment,
  UpdateCommentDto,
} from "../types/comment.types";

export const commentKeys = {
  all: (workspaceId: string, taskId: string) =>
    ["workspaces", workspaceId, "tasks", taskId, "comments"] as const,
};

export function useTaskComments(workspaceId: string, taskId: string) {
  return useQuery({
    queryKey: commentKeys.all(workspaceId, taskId),
    queryFn: () => getTaskComments(workspaceId, taskId),
    enabled: Boolean(workspaceId && taskId),
  });
}

export function useCreateComment(workspaceId: string, taskId: string) {
  const queryClient = useQueryClient();
  const queryKey = commentKeys.all(workspaceId, taskId);

  return useMutation({
    mutationFn: (dto: CreateCommentDto) =>
      createComment(workspaceId, taskId, dto),
    onSuccess: (created) => {
      queryClient.setQueryData<TaskComment[]>(queryKey, (old = []) =>
        old.some((item) => item.id === created.id) ? old : [...old, created]
      );
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useUpdateComment(workspaceId: string, taskId: string) {
  const queryClient = useQueryClient();
  const queryKey = commentKeys.all(workspaceId, taskId);

  return useMutation({
    mutationFn: ({
      commentId,
      dto,
    }: {
      commentId: string;
      dto: UpdateCommentDto;
    }) => updateComment(workspaceId, taskId, commentId, dto),
    onMutate: async ({ commentId, dto }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TaskComment[]>(queryKey);

      queryClient.setQueryData<TaskComment[]>(queryKey, (old = []) =>
        old.map((item) =>
          item.id === commentId
            ? {
                ...item,
                content: dto.content,
                updated_at: new Date().toISOString(),
              }
            : item
        )
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useDeleteComment(workspaceId: string, taskId: string) {
  const queryClient = useQueryClient();
  const queryKey = commentKeys.all(workspaceId, taskId);

  return useMutation({
    mutationFn: (commentId: string) =>
      deleteComment(workspaceId, taskId, commentId),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TaskComment[]>(queryKey);

      queryClient.setQueryData<TaskComment[]>(queryKey, (old = []) =>
        old.filter((item) => item.id !== commentId)
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}