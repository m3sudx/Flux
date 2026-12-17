"use client";

import { Search, X } from "lucide-react";
import type { AiHistoryTypeFilter } from "../types/ai.types";

interface AiHistoryToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedType: AiHistoryTypeFilter;
  onTypeChange: (type: AiHistoryTypeFilter) => void;
  totalCount: number;
  filteredCount: number;
}

const FILTER_TABS: { value: AiHistoryTypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "task_breakdown", label: "Task Breakdown" },
  { value: "draft", label: "Draft" },
];

export function AiHistoryToolbar({
  search,
  onSearchChange,
  selectedType,
  onTypeChange,
  totalCount,
  filteredCount,
}: AiHistoryToolbarProps) {
  const isFiltered = search.trim().length > 0 || selectedType !== "all";

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#27272A] bg-[#161618] p-4 sm:flex-row sm:items-center">
      {/* Search Input */}
      <div className="relative flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search prompts or outputs..."
          className="h-9 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] pr-8 pl-9 text-xs text-[#F4F4F5] placeholder-[#A1A1AA]/50 transition-colors focus:border-[#FF6B00] focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#A1A1AA] hover:text-[#F4F4F5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Type Filter Pills & Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <span className="font-mono text-[11px] text-[#A1A1AA]">
          {isFiltered
            ? `${filteredCount} of ${totalCount} entries`
            : `${totalCount} ${totalCount === 1 ? "entry" : "entries"}`}
        </span>

        <div className="inline-flex rounded-lg border border-[#27272A] bg-[#0F0F10] p-1">
          {FILTER_TABS.map((tab) => {
            const isActive = selectedType === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onTypeChange(tab.value)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isActive
                    ? "bg-[#1C1C1F] font-medium text-[#F4F4F5] shadow-xs"
                    : "text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}