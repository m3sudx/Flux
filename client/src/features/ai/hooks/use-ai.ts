"use client";

import { useQuery } from "@tanstack/react-query";
import { getWorkspaceAiHistory } from "../api/ai.api";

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