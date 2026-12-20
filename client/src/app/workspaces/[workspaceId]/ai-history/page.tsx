"use client";

import { useMemo, useState } from "react";
import { AiHistoryDetailModal } from "@/features/ai/components/AiHistoryDetailModal";
import { AiHistoryList } from "@/features/ai/components/AiHistoryList";
import { AiHistoryToolbar } from "@/features/ai/components/AiHistoryToolbar";
import { useWorkspaceAiHistory } from "@/features/ai/hooks/use-ai";
import type {
  AiHistoryItem,
  AiHistoryTypeFilter,
} from "@/features/ai/types/ai.types";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";

export default function WorkspaceAiHistoryPage() {
  const { workspace } = useWorkspace();
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<AiHistoryTypeFilter>("all");
  const [selectedItem, setSelectedItem] = useState<AiHistoryItem | null>(null);

  const {
    data: history = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useWorkspaceAiHistory(workspace.id);

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return history.filter((item) => {
      if (selectedType !== "all" && item.type !== selectedType) {
        return false;
      }

      if (!query) return true;

      const inPrompt = item.prompt.toLowerCase().includes(query);
      const inResponse = item.response_text.toLowerCase().includes(query);
      const inSubtasks = item.subtasks.some((subtask) =>
        subtask.title.toLowerCase().includes(query)
      );
      const inTasks = item.tasks_preview.some(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          (task.description?.toLowerCase().includes(query) ?? false)
      );

      return inPrompt || inResponse || inSubtasks || inTasks;
    });
  }, [history, search, selectedType]);

  function handleResetFilters() {
    setSearch("");
    setSelectedType("all");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-xl font-semibold text-[#F4F4F5]">AI History</h1>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Browse past Gemini prompts, drafts, and task breakdowns generated in{" "}
          <span className="font-medium text-[#F4F4F5]">{workspace.name}</span>.
        </p>
      </div>

      <AiHistoryToolbar
        search={search}
        onSearchChange={setSearch}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        totalCount={history.length}
        filteredCount={filteredHistory.length}
      />

      <AiHistoryList
        items={filteredHistory}
        totalCount={history.length}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        onResetFilters={handleResetFilters}
        onSelectItem={setSelectedItem}
      />

      <AiHistoryDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}