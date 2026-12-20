"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useBreakdownTask } from "../hooks/use-ai";
import type { AiSubtask, EditableAiSubtask } from "../types/ai.types";

interface AiTaskBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  projectId: string;
  taskId?: string;
  initialTitle?: string;
  initialDescription?: string;
  onApplySubtasks?: (subtasks: AiSubtask[]) => Promise<void> | void;
  applyButtonLabel?: string;
}

function toEditableSubtasks(subtasks: AiSubtask[]): EditableAiSubtask[] {
  return subtasks.map((subtask, index) => ({
    ...subtask,
    id: `subtask-${Date.now()}-${index}`,
    selected: true,
  }));
}

function AiTaskBreakdownForm({
  workspaceId,
  projectId,
  taskId,
  initialTitle = "",
  initialDescription = "",
  onApplySubtasks,
  applyButtonLabel,
  onClose,
}: Omit<AiTaskBreakdownModalProps, "isOpen">) {
  const [step, setStep] = useState<"input" | "review">("input");
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [subtasks, setSubtasks] = useState<EditableAiSubtask[]>([]);
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<"markdown" | null>(null);

  const breakdownMutation = useBreakdownTask(workspaceId);

  const selectedSubtasks = subtasks.filter(
    (item) => item.selected && item.title.trim().length > 0
  );

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!taskId && !trimmedTitle) {
      setValidationError("Enter a task title before generating subtasks.");
      return;
    }

    try {
      const result = await breakdownMutation.mutateAsync({
        project_id: projectId,
        ...(taskId ? { task_id: taskId } : {}),
        ...(trimmedTitle ? { title: trimmedTitle } : {}),
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
      });

      setSubtasks(toEditableSubtasks(result.breakdown.subtasks ?? []));
      setTokensUsed(result.generation.tokens_used ?? null);
      setStep("review");
    } catch {
      // Displayed from breakdownMutation.error below
    }
  }

  function handleToggleSubtask(id: string) {
    setSubtasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  }

  function handleUpdateSubtask(id: string, nextTitle: string) {
    setSubtasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, title: nextTitle } : item
      )
    );
  }

  function handleRemoveSubtask(id: string) {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddSubtask() {
    setSubtasks((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        title: "",
        estimated_minutes: 0,
        selected: true,
      },
    ]);
  }

  async function handleCopyMarkdown() {
    if (selectedSubtasks.length === 0) return;

    const markdown = selectedSubtasks
      .map((item) => `- [ ] ${item.title.trim()}`)
      .join("\n");

    await navigator.clipboard.writeText(markdown);
    setCopiedFormat("markdown");
    setTimeout(() => setCopiedFormat(null), 2000);
  }

  async function handleApply() {
    if (!onApplySubtasks || selectedSubtasks.length === 0) return;

    setIsApplying(true);
    setValidationError(null);
    try {
      await onApplySubtasks(
        selectedSubtasks.map(({ title: t, estimated_minutes }) => ({
          title: t.trim(),
          estimated_minutes,
        }))
      );
      onClose();
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : "Failed to save the selected subtasks."
      );
    } finally {
      setIsApplying(false);
    }
  }

  const errorMessage =
    validationError ??
    (breakdownMutation.error instanceof Error
      ? breakdownMutation.error.message
      : breakdownMutation.isError
        ? "Failed to generate subtasks. Please try again."
        : null);

  if (step === "input") {
    return (
      <form onSubmit={handleGenerate} className="space-y-4">
        <p className="text-xs leading-relaxed text-[#A1A1AA]">
          Describe the task and Gemini will split it into 3–8 sequential,
          actionable subtasks.
        </p>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-breakdown-title"
            className="block text-xs font-medium text-[#F4F4F5]"
          >
            Task Title
            {!taskId && <span className="ml-1 text-[#FF6B00]">*</span>}
          </label>
          <input
            id="ai-breakdown-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Implement webhook retry queue for Stripe payments"
            disabled={breakdownMutation.isPending}
            className="h-9 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 text-xs text-[#F4F4F5] placeholder-[#A1A1AA]/50 transition-colors focus:border-[#FF6B00] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-breakdown-description"
            className="block text-xs font-medium text-[#F4F4F5]"
          >
            Context & Acceptance Details{" "}
            <span className="font-normal text-[#A1A1AA]">(optional)</span>
          </label>
          <textarea
            id="ai-breakdown-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add stack details, constraints, edge cases, or existing API endpoints..."
            disabled={breakdownMutation.isPending}
            className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-xs leading-relaxed text-[#F4F4F5] placeholder-[#A1A1AA]/50 transition-colors focus:border-[#FF6B00] focus:outline-none disabled:opacity-60"
          />
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={breakdownMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={breakdownMutation.isPending}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Generate Subtasks
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2 font-mono text-[11px] text-[#A1A1AA]">
        <span className="text-[#F4F4F5]">
          {selectedSubtasks.length} selected
        </span>

        {tokensUsed !== null && (
          <span className="rounded border border-[#27272A] bg-[#161618] px-1.5 py-0.5 text-[10px]">
            {tokensUsed} tokens
          </span>
        )}
      </div>

      {/* Editable Subtask List */}
      <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1">
        {subtasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#27272A] bg-[#0F0F10] p-6 text-center text-xs text-[#A1A1AA]">
            No subtasks left. Add one manually or go back to regenerate.
          </div>
        ) : (
          subtasks.map((subtask, index) => (
            <div
              key={subtask.id}
              className={`flex items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                subtask.selected
                  ? "border-[#27272A] bg-[#0F0F10]"
                  : "border-[#27272A]/60 bg-[#0F0F10]/50 opacity-60"
              }`}
            >
              <input
                type="checkbox"
                checked={subtask.selected}
                onChange={() => handleToggleSubtask(subtask.id)}
                className="mt-2 h-3.5 w-3.5 shrink-0 accent-[#FF6B00]"
              />

              <span className="mt-2 w-5 shrink-0 font-mono text-[10px] text-[#A1A1AA]">
                {String(index + 1).padStart(2, "0")}
              </span>

              <textarea
                rows={2}
                value={subtask.title}
                onChange={(e) =>
                  handleUpdateSubtask(subtask.id, e.target.value)
                }
                placeholder="Subtask action item..."
                className="min-w-0 flex-1 resize-none rounded-md border border-transparent bg-transparent px-2 py-1 text-xs leading-relaxed text-[#F4F4F5] transition-colors focus:border-[#FF6B00] focus:bg-[#161618] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => handleRemoveSubtask(subtask.id)}
                aria-label="Remove subtask"
                className="mt-1 shrink-0 rounded p-1 text-[#A1A1AA] transition-colors hover:bg-rose-500/10 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}

        <button
          type="button"
          onClick={handleAddSubtask}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#27272A] text-xs text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Subtask
        </button>
      </div>

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] pt-3">
        <button
          type="button"
          onClick={() => setStep("input")}
          disabled={isApplying}
          className="inline-flex items-center gap-1 text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] disabled:opacity-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Edit Prompt
        </button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopyMarkdown}
            disabled={selectedSubtasks.length === 0 || isApplying}
          >
            {copiedFormat === "markdown" ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy Checklist
              </>
            )}
          </Button>

          {onApplySubtasks ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isApplying}
              disabled={selectedSubtasks.length === 0}
              onClick={handleApply}
            >
              {applyButtonLabel ??
                `Add ${selectedSubtasks.length} ${
                  selectedSubtasks.length === 1 ? "Subtask" : "Subtasks"
                }`}
            </Button>
          ) : (
            <Button type="button" variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AiTaskBreakdownModal({
  isOpen,
  onClose,
  ...rest
}: AiTaskBreakdownModalProps) {
  return (
    <Modal open={isOpen} onClose={onClose} title="AI Task Breakdown">
      {isOpen && (
        <AiTaskBreakdownForm
          key={`${rest.projectId}-${rest.taskId ?? "new"}-${rest.initialTitle ?? ""}`}
          onClose={onClose}
          {...rest}
        />
      )}
    </Modal>
  );
}