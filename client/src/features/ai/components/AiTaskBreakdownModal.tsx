"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useProjectTasks } from "@/features/tasks/hooks/use-tasks";
import type { Task } from "@/features/tasks/types/task.types";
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

function formatStatusLabel(status?: string | null): string {
  if (!status) return "";
  return status.replace(/_/g, " ");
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
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    taskId ?? null
  );
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [subtasks, setSubtasks] = useState<EditableAiSubtask[]>([]);
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<"markdown" | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const breakdownMutation = useBreakdownTask(workspaceId);
  const { data: projectTasks = [], isLoading: isTasksLoading } =
    useProjectTasks(projectId);

  const filteredTasks = useMemo(() => {
    const query = title.trim().toLowerCase();
    if (!query) return projectTasks;

    return projectTasks.filter((task) =>
      task.title.toLowerCase().includes(query)
    );
  }, [projectTasks, title]);

  const linkedTask = useMemo(
    () =>
      selectedTaskId
        ? (projectTasks.find((task) => task.id === selectedTaskId) ?? null)
        : null,
    [projectTasks, selectedTaskId]
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedSubtasks = subtasks.filter(
    (item) => item.selected && item.title.trim().length > 0
  );

  function handleSelectTask(task: Task) {
    setSelectedTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setIsDropdownOpen(false);
    setActiveIndex(-1);
    setValidationError(null);
  }

  function handleUnlinkTask() {
    setSelectedTaskId(null);
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    setIsDropdownOpen(true);
    setActiveIndex(-1);

    // Clear link if the user edits away from the selected task's title
    if (selectedTaskId) {
      setSelectedTaskId(null);
    }
  }

  function handleTitleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
        setActiveIndex(0);
        return;
      }
      if (filteredTasks.length > 0) {
        setActiveIndex((prev) =>
          prev < filteredTasks.length - 1 ? prev + 1 : 0
        );
      }
      return;
    }

    if (e.key === "ArrowUp") {
      if (!isDropdownOpen || filteredTasks.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : filteredTasks.length - 1
      );
      return;
    }

    if (e.key === "Enter" && isDropdownOpen && activeIndex >= 0) {
      const picked = filteredTasks[activeIndex];
      if (picked) {
        e.preventDefault();
        handleSelectTask(picked);
      }
      return;
    }

    if (e.key === "Escape" && isDropdownOpen) {
      e.preventDefault();
      e.stopPropagation();
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!selectedTaskId && !trimmedTitle) {
      setValidationError("Enter a task title or select an existing task.");
      return;
    }

    try {
      const result = await breakdownMutation.mutateAsync({
        project_id: projectId,
        ...(selectedTaskId ? { task_id: selectedTaskId } : {}),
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
          Pick an existing project task or type a new one, and Gemini will split
          it into 3–8 sequential, actionable subtasks.
        </p>

        <div className="space-y-1.5" ref={dropdownRef}>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="ai-breakdown-title"
              className="block text-xs font-medium text-[#F4F4F5]"
            >
              Task Title
              {!selectedTaskId && <span className="ml-1 text-[#FF6B00]">*</span>}
            </label>

            {selectedTaskId && (
              <span className="inline-flex items-center gap-1 rounded border border-[#FF6B00]/30 bg-[#FF6B00]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#FF6B00]">
                <Link2 className="h-2.5 w-2.5" />
                {linkedTask ? "Linked task" : "Task linked"}
                <button
                  type="button"
                  onClick={handleUnlinkTask}
                  aria-label="Unlink existing task"
                  className="ml-0.5 rounded hover:text-[#F4F4F5]"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            )}
          </div>

          <div className="relative">
            <input
              id="ai-breakdown-title"
              type="text"
              role="combobox"
              aria-expanded={isDropdownOpen}
              aria-controls="existing-task-suggestions"
              aria-autocomplete="list"
              autoComplete="off"
              value={title}
              onFocus={() => setIsDropdownOpen(true)}
              onChange={(e) => handleTitleChange(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              placeholder="Search existing tasks or type a new title..."
              disabled={breakdownMutation.isPending}
              className="h-9 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] pr-8 pl-3 text-xs text-[#F4F4F5] placeholder-[#A1A1AA]/50 transition-colors focus:border-[#FF6B00] focus:outline-none disabled:opacity-60"
            />

            <button
              type="button"
              tabIndex={-1}
              aria-label="Toggle task suggestions"
              disabled={breakdownMutation.isPending}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDropdownOpen && !breakdownMutation.isPending && (
              <div
                id="existing-task-suggestions"
                role="listbox"
                className="absolute right-0 left-0 z-50 mt-1 max-h-52 overflow-y-auto rounded-lg border border-[#27272A] bg-[#161618] p-1 shadow-xl"
              >
                {isTasksLoading ? (
                  <div className="flex items-center gap-2 px-2.5 py-2 text-xs text-[#A1A1AA]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF6B00]" />
                    Loading project tasks...
                  </div>
                ) : filteredTasks.length === 0 ? (
                  <div className="px-2.5 py-2 text-[11px] text-[#A1A1AA]">
                    {projectTasks.length === 0
                      ? "No existing tasks yet — type a title to generate subtasks."
                      : "No matching tasks. Submit to break down as a new task."}
                  </div>
                ) : (
                  filteredTasks.map((task, idx) => {
                    const isHighlighted = idx === activeIndex;
                    const isSelected = task.id === selectedTaskId;

                    return (
                      <button
                        key={task.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelectTask(task)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left transition-colors ${
                          isHighlighted || isSelected
                            ? "bg-[#1C1C1F] text-[#F4F4F5]"
                            : "text-[#F4F4F5]/90 hover:bg-[#1C1C1F]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                              {task.description}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {task.status && (
                            <span className="rounded border border-[#27272A] bg-[#0F0F10] px-1.5 py-0.5 font-mono text-[10px] capitalize text-[#A1A1AA]">
                              {formatStatusLabel(task.status)}
                            </span>
                          )}
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#FF6B00]" />
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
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