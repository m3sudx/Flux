"use client";

import { useState, type KeyboardEvent } from "react";
import {
  AlertCircle,
  Check,
  ChevronUp,
  ListChecks,
  RotateCcw,
  Sparkles,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useDraftTask } from "../hooks/use-ai";
import type { DraftTaskResult } from "../types/ai.types";

interface SelectableSubtask {
  id: string;
  title: string;
  selected: boolean;
}

interface AiTaskDraftPanelProps {
  workspaceId: string;
  projectId: string;
  projectContext?: string;
  disabled?: boolean;
  onApplyDraft: (draft: DraftTaskResult, selectedSubtasks: string[]) => void;
  onSuggestedSubtasksChange?: (selectedSubtasks: string[]) => void;
  onRevertDraft: () => void;
}

const MIN_PROMPT_LENGTH = 5;
const MAX_PROMPT_LENGTH = 2000;

export function AiTaskDraftPanel({
  workspaceId,
  projectId,
  projectContext,
  disabled = false,
  onApplyDraft,
  onSuggestedSubtasksChange,
  onRevertDraft,
}: AiTaskDraftPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const [subtasks, setSubtasks] = useState<SelectableSubtask[]>([]);

  const draftMutation = useDraftTask(workspaceId);
  const trimmedPrompt = prompt.trim();
  const isBusy = draftMutation.isPending || disabled;

  async function handleGenerate() {
    setValidationError(null);

    if (trimmedPrompt.length < MIN_PROMPT_LENGTH) {
      setValidationError(
        `Prompt must be at least ${MIN_PROMPT_LENGTH} characters.`
      );
      return;
    }

    if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
      setValidationError(
        `Prompt must be at most ${MAX_PROMPT_LENGTH} characters.`
      );
      return;
    }

    try {
      const result = await draftMutation.mutateAsync({
        project_id: projectId,
        prompt: trimmedPrompt,
        projectContext,
      });

      const selectable: SelectableSubtask[] =
        result.draft.suggested_subtasks.map((title, idx) => ({
          id: `draft-sub-${Date.now()}-${idx}`,
          title,
          selected: true,
        }));

      setSubtasks(selectable);
      setTokensUsed(result.generation?.tokens_used ?? null);
      setHasApplied(true);

      onApplyDraft(
        result.draft,
        selectable.map((item) => item.title)
      );
    } catch {
      // Displayed via draftMutation.error below while preserving the prompt
    }
  }

  function handlePromptKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isBusy) void handleGenerate();
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.stopPropagation();
      setIsOpen(false);
    }
  }

  function handleToggleSubtask(id: string) {
    setSubtasks((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      );
      onSuggestedSubtasksChange?.(
        next.filter((item) => item.selected).map((item) => item.title)
      );
      return next;
    });
  }

  function handleRevert() {
    setHasApplied(false);
    setTokensUsed(null);
    setSubtasks([]);
    setValidationError(null);
    onSuggestedSubtasksChange?.([]);
    onRevertDraft();
  }

  const selectedCount = subtasks.filter((item) => item.selected).length;
  const errorMessage =
    validationError ??
    (draftMutation.error instanceof Error
      ? draftMutation.error.message
      : draftMutation.isError
        ? "Failed to draft task. Please try again."
        : null);

  if (!isOpen) {
    return (
      <div className="flex items-center justify-between gap-2 pb-1">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          disabled={disabled}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#1C1C1F] px-3 text-xs font-medium text-[#F4F4F5] transition-colors hover:border-[#FF6B00]/40 hover:bg-[#FF6B00]/10 disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FF6B00]" aria-hidden="true" />
          <span>Draft with AI</span>
        </button>

        {hasApplied && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[#A1A1AA]">
              Draft applied
            </span>
            <button
              type="button"
              onClick={handleRevert}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] cursor-pointer"
            >
              <Undo2 className="h-3 w-3" aria-hidden="true" />
              Revert
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-[#27272A] bg-[#0F0F10] p-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#FF6B00]" aria-hidden="true" />
          <span className="text-xs font-medium text-[#F4F4F5]">
            Draft with AI
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Collapse AI draft panel"
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
        >
          <span>Hide</span>
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Prompt Input */}
      <div className="space-y-1.5">
        <textarea
          rows={2}
          autoFocus
          maxLength={MAX_PROMPT_LENGTH}
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            if (validationError) setValidationError(null);
          }}
          onKeyDown={handlePromptKeyDown}
          disabled={isBusy}
          aria-label="Describe the task you want to draft"
          placeholder="Describe the task in one line (e.g., Add password reset email flow with rate limiting)..."
          className="w-full resize-none rounded-lg border border-[#27272A] bg-[#161618] px-3 py-2 text-xs leading-relaxed text-[#F4F4F5] placeholder:text-[#A1A1AA]/55 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] tabular-nums text-[#A1A1AA]">
            Ctrl/⌘ + Enter · {trimmedPrompt.length}/{MAX_PROMPT_LENGTH}
          </span>

          <div className="flex items-center gap-2">
            {hasApplied && (
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={isBusy || trimmedPrompt.length < MIN_PROMPT_LENGTH}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#27272A] bg-[#1C1C1F] px-2 text-[11px] font-medium text-[#F4F4F5] transition-colors hover:border-[#3F3F46] disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Regenerate
              </button>
            )}

            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={draftMutation.isPending}
              disabled={isBusy || trimmedPrompt.length < MIN_PROMPT_LENGTH}
              onClick={() => void handleGenerate()}
            >
              <Sparkles className="mr-1.5 h-3 w-3" aria-hidden="true" />
              {hasApplied ? "Draft Again" : "Generate Draft"}
            </Button>
          </div>
        </div>
      </div>

      {/* Inline Error */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Applied Status Strip */}
      {hasApplied && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#27272A] bg-[#161618] px-2.5 py-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#F4F4F5]">
              Draft applied — review before creating
            </span>
            {tokensUsed !== null && (
              <span className="rounded border border-[#27272A] bg-[#0F0F10] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                {tokensUsed} tokens
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleRevert}
            disabled={isBusy}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] disabled:opacity-50 cursor-pointer"
          >
            <Undo2 className="h-3 w-3" aria-hidden="true" />
            Revert
          </button>
        </div>
      )}

      {/* Suggested Subtasks Selector */}
      {hasApplied && subtasks.length > 0 && (
        <div className="space-y-1.5 border-t border-[#27272A] pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ListChecks
                className="h-3.5 w-3.5 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <span className="text-[11px] font-medium text-[#F4F4F5]">
                Suggested Subtasks
              </span>
              <span className="rounded border border-[#27272A] bg-[#161618] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                {selectedCount}/{subtasks.length}
              </span>
            </div>
            <span className="text-[10px] text-[#A1A1AA]">
              Added on task creation
            </span>
          </div>

          <div className="max-h-36 space-y-1 overflow-y-auto pr-0.5">
            {subtasks.map((subtask) => (
              <button
                key={subtask.id}
                type="button"
                role="checkbox"
                aria-checked={subtask.selected}
                onClick={() => handleToggleSubtask(subtask.id)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-md border px-2 py-1.5 text-left transition-colors cursor-pointer",
                  subtask.selected
                    ? "border-[#27272A] bg-[#161618] text-[#F4F4F5] hover:border-[#3F3F46]"
                    : "border-[#27272A]/60 bg-[#161618]/50 text-[#A1A1AA] opacity-65"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors",
                    subtask.selected
                      ? "border-[#FF6B00] bg-[#FF6B00] text-[#0F0F10]"
                      : "border-[#3F3F46] bg-transparent"
                  )}
                >
                  {subtask.selected && (
                    <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1 break-words text-[11px] leading-relaxed">
                  {subtask.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}