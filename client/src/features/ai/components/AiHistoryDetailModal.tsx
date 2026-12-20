"use client";

import { useState } from "react";
import { Check, Copy, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { AiHistoryItem } from "../types/ai.types";

interface AiHistoryDetailModalProps {
  item: AiHistoryItem | null;
  onClose: () => void;
}

function formatFullTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AiHistoryDetailModal({
  item,
  onClose,
}: AiHistoryDetailModalProps) {
  const [copiedSection, setCopiedSection] = useState<
    "prompt" | "output" | null
  >(null);

  if (!item) return null;

  const actorName = item.actor.full_name || item.actor.email;

  async function handleCopy(section: "prompt" | "output", text: string) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  }

  const formattedOutput =
    item.response_text ||
    (item.subtasks.length > 0
      ? item.subtasks.map((s) => `- [ ] ${s.title}`).join("\n")
      : item.tasks_preview.length > 0
        ? item.tasks_preview
            .map(
              (t, idx) =>
                `${idx + 1}. ${t.title}${t.description ? `\n   ${t.description}` : ""}`
            )
            .join("\n")
        : "No text output recorded.");

  return (
    <Modal open={Boolean(item)} onClose={onClose} title="AI Generation Details">
      <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
        {/* Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2 text-[11px] text-[#A1A1AA]">
          <div className="flex items-center gap-2">
            <span className="font-mono font-medium uppercase text-[#FF6B00]">
              {item.type.replace(/_/g, " ")}
            </span>
            {item.model && (
              <>
                <span className="text-[#27272A]">•</span>
                <span className="font-mono">{item.model}</span>
              </>
            )}
            {item.tokens_used !== null && (
              <>
                <span className="text-[#27272A]">•</span>
                <span className="font-mono">{item.tokens_used} tokens</span>
              </>
            )}
          </div>
          <span className="font-mono">
            {actorName} · {formatFullTimestamp(item.created_at)}
          </span>
        </div>

        {/* Prompt Section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#A1A1AA]">Prompt</span>
            <button
              type="button"
              onClick={() => handleCopy("prompt", item.prompt)}
              className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
            >
              {copiedSection === "prompt" ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy Prompt
                </>
              )}
            </button>
          </div>
          <div className="rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-xs leading-relaxed whitespace-pre-wrap text-[#F4F4F5]">
            {item.prompt || "—"}
          </div>
        </div>

        {/* Structured Subtasks Breakdown (when present) */}
        {item.subtasks.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
              <ListChecks className="h-3.5 w-3.5 text-[#FF6B00]" />
              <span>Subtasks ({item.subtasks.length})</span>
            </div>
            <ul className="space-y-1.5">
              {item.subtasks.map((subtask, idx) => (
                <li
                  key={`${subtask.title}-${idx}`}
                  className="rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2 text-xs text-[#F4F4F5]"
                >
                  <span className="mr-2 font-mono text-[10px] text-[#A1A1AA]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {subtask.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Structured Task Breakdown Preview (when present) */}
        {item.tasks_preview.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
              <ListChecks className="h-3.5 w-3.5 text-[#FF6B00]" />
              <span>Generated Tasks ({item.tasks_preview.length})</span>
            </div>
            <ul className="space-y-2">
              {item.tasks_preview.map((task, idx) => (
                <li
                  key={`${task.title}-${idx}`}
                  className="rounded-lg border border-[#27272A] bg-[#0F0F10] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#F4F4F5]">
                      {task.title}
                    </p>
                    {task.priority && (
                      <span className="rounded border border-[#27272A] bg-[#1C1C1F] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#A1A1AA]">
                        {task.priority}
                      </span>
                    )}
                  </div>
                  {task.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {task.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Response Output Section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#A1A1AA]">
              Generated Output
            </span>
            <button
              type="button"
              onClick={() => handleCopy("output", formattedOutput)}
              className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
            >
              {copiedSection === "output" ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy Output
                </>
              )}
            </button>
          </div>
          <div className="rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-xs leading-relaxed whitespace-pre-wrap text-[#F4F4F5]">
            {formattedOutput}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}