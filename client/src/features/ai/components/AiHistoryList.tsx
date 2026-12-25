"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  ListChecks,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AiGenerationType, AiHistoryItem } from "../types/ai.types";

interface AiHistoryListProps {
  items: AiHistoryItem[];
  totalCount: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
  onSelectItem: (item: AiHistoryItem) => void;
}

function getInitials(name: string | null, email: string): string {
  const source = (name || email.split("@")[0] || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTypeBadge(type: AiGenerationType): {
  label: string;
  className: string;
} {
  switch (type) {
    case "breakdown":
      return {
        label: "Breakdown",
        className: "border-[#FF6B00]/30 bg-[#FF6B00]/10 text-[#FF6B00]",
      };
    case "draft_task":
      return {
        label: "Draft Task",
        className: "border-sky-500/30 bg-sky-500/10 text-sky-400",
      };
    case "summarize":
      return {
        label: "Summarize",
        className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
      };
    default:
      return {
        label: type.replace(/_/g, " "),
        className: "border-[#27272A] bg-[#1C1C1F] text-[#A1A1AA]",
      };
  }
}

export function AiHistoryList({
  items,
  totalCount,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onResetFilters,
  onSelectItem,
}: AiHistoryListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopyOutput(
    e: React.MouseEvent<HTMLButtonElement>,
    item: AiHistoryItem
  ) {
    e.stopPropagation();
    const copyPayload =
      item.response_text ||
      (item.subtasks.length > 0
        ? item.subtasks.map((s) => `- [ ] ${s.title}`).join("\n")
        : item.tasks_preview.length > 0
          ? item.tasks_preview.map((t) => `- ${t.title}`).join("\n")
          : item.prompt);

    await navigator.clipboard.writeText(copyPayload);
    setCopiedId(item.id);
    setTimeout(
      () => setCopiedId((prev) => (prev === item.id ? null : prev)),
      2000
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((skeleton) => (
          <div
            key={skeleton}
            className="animate-pulse rounded-xl border border-[#27272A] bg-[#161618] p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-28 rounded bg-[#1C1C1F]" />
              <div className="h-4 w-20 rounded bg-[#1C1C1F]" />
            </div>
            <div className="mt-4 h-4 w-3/4 rounded bg-[#1C1C1F]" />
            <div className="mt-2 h-3 w-1/2 rounded bg-[#1C1C1F]" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-[#161618] p-8 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h2 className="text-sm font-semibold text-[#F4F4F5]">
          Failed to load AI history
        </h2>
        <p className="mx-auto mt-1 max-w-md font-mono text-xs text-rose-300/90">
          {errorMessage ||
            "We couldn't retrieve the AI generation log for this workspace."}
        </p>
        <div className="mt-4">
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (totalCount === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#27272A] bg-[#161618]/60 p-10 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#1C1C1F] text-[#FF6B00]">
          <Sparkles className="h-5 w-5" />
        </div>
        <h2 className="text-sm font-semibold text-[#F4F4F5]">
          No AI generations yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
          Prompts, project drafts, and task breakdowns generated by AI in this
          workspace will be logged here for your team to review and reuse.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#27272A] bg-[#161618] p-8 text-center">
        <h2 className="text-sm font-semibold text-[#F4F4F5]">
          No matching AI history entries
        </h2>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          Try clearing your search keyword or switching the generation filter.
        </p>
        <div className="mt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onResetFilters}
          >
            Reset Filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const typeBadge = formatTypeBadge(item.type);
        const isCopied = copiedId === item.id;
        const actorName =
          item.actor.full_name || item.actor.email.split("@")[0];

        return (
          <article
            key={item.id}
            onClick={() => onSelectItem(item)}
            className="group cursor-pointer rounded-xl border border-[#27272A] bg-[#161618] p-5 transition-colors hover:border-[#3F3F46] hover:bg-[#1C1C1F]/70"
          >
            {/* Top Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium capitalize ${typeBadge.className}`}
                >
                  {typeBadge.label}
                </span>

                {item.model && (
                  <span className="rounded-md border border-[#27272A] bg-[#0F0F10] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                    {item.model}
                  </span>
                )}

                {item.subtasks.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#27272A] bg-[#0F0F10] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                    <ListChecks className="h-3 w-3 text-[#FF6B00]" />
                    {item.subtasks.length}{" "}
                    {item.subtasks.length === 1 ? "subtask" : "subtasks"}
                  </span>
                )}

                {item.tokens_used !== null && (
                  <span className="rounded-md border border-[#27272A] bg-[#0F0F10] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                    {item.tokens_used} tokens
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  {item.actor.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.actor.avatar_url}
                      alt={actorName}
                      className="h-5 w-5 rounded-full border border-[#27272A] object-cover"
                    />
                  ) : (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C1F] text-[9px] font-semibold text-[#F4F4F5]">
                      {getInitials(item.actor.full_name, item.actor.email)}
                    </div>
                  )}
                  <span className="text-xs text-[#A1A1AA]">{actorName}</span>
                </div>

                <span className="text-[#27272A]">•</span>

                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  {formatRelativeTime(item.created_at)}
                </span>
              </div>
            </div>

            {/* Prompt & Response Preview */}
            <div className="mt-3.5 space-y-1.5">
              <p className="line-clamp-2 text-sm font-medium text-[#F4F4F5]">
                {item.prompt || "Untitled prompt"}
              </p>

              {item.response_text && (
                <p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {item.response_text}
                </p>
              )}
            </div>

            {/* Footer Quick Actions */}
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#27272A]/70 pt-3">
              <button
                type="button"
                onClick={(e) => handleCopyOutput(e, item)}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#27272A] bg-[#0F0F10] px-2.5 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#F4F4F5]"
              >
                {isCopied ? (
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

              <span className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#A1A1AA] transition-colors group-hover:text-[#F4F4F5]">
                Inspect
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}