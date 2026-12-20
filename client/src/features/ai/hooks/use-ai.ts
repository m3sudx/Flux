"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { breakdownTask, getWorkspaceAiHistory } from "../api/ai.api";
import type { BreakdownTaskInput } from "../types/ai.types";

export const aiKeys = {
  all: (workspaceId: string) => ["workspaces", workspaceId, "ai"] as const,
  history: (workspaceId: string) =>
    ["workspaces", workspaceId, "ai", "history"] as const,
};

export function useWorkspaceAiHistory(workspaceId: string) {
  return useQuery({
    queryKey: aiKeys.history(workspaceId),
    queryFn: () => getWorkspaceAiHistory(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useBreakdownTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BreakdownTaskInput) =>
      breakdownTask(workspaceId, input),
    retry: 0,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: aiKeys.history(workspaceId),
      });
    },
  });
}