"use client";

import { Kanban, List, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
import type {
  TaskFilters,
  TaskPriority,
  TaskViewMode,
} from "../types/task.types";

interface TaskToolbarProps {
  filters: TaskFilters;
  onFiltersChange: (next: TaskFilters) => void;
  activeView: TaskViewMode;
  onViewChange: (view: TaskViewMode) => void;
  onCreateClick: () => void;
}

export function TaskToolbar({
  filters,
  onFiltersChange,
  activeView,
  onViewChange,
  onCreateClick,
}: TaskToolbarProps) {
  const { workspace, role } = useWorkspace();
  const { data: members } = useWorkspaceMembers(workspace.id);
  const canWrite = role !== "viewer";

  return (
    <section
      aria-label="Task controls"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#27272A] bg-[#161618] px-4 py-3"
    >
      {/* Left Group: Search & Filter Dropdowns */}
      <div className="flex min-w-[260px] flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[180px] flex-1 max-w-[260px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="h-9 w-full rounded-lg border border-[#27272A] bg-[#0F0F10] pl-9 pr-3 text-[13px] text-[#F4F4F5] placeholder:text-[#A1A1AA] transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
          />
        </div>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              priority: e.target.value as TaskPriority | "all",
            })
          }
          className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 pr-8 text-[12px] font-medium text-[#F4F4F5] transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] cursor-pointer"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Filter by assignee"
          value={filters.assigneeId}
          onChange={(e) =>
            onFiltersChange({ ...filters, assigneeId: e.target.value })
          }
          className="h-9 rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 pr-8 text-[12px] font-medium text-[#F4F4F5] transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] cursor-pointer"
        >
          <option value="all">All Assignees</option>
          <option value="unassigned">Unassigned</option>
          {members?.map((member) => {
            const label =
              member.profile.full_name?.trim() || member.profile.email;
            return (
              <option key={member.user_id} value={member.user_id}>
                {label}
              </option>
            );
          })}
        </select>
      </div>

      {/* Right Group: Segmented View Switcher & + New Task CTA */}
      <div className="flex shrink-0 items-center gap-2.5">
        <div
          role="tablist"
          aria-label="View mode"
          className="inline-flex items-center gap-1 rounded-lg border border-[#27272A] bg-[#0F0F10] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "board"}
            onClick={() => onViewChange("board")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer",
              activeView === "board"
                ? "bg-[#1C1C1F] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            )}
          >
            <Kanban
              className={cn(
                "h-3.5 w-3.5",
                activeView === "board" ? "text-[#FF6B00]" : "text-current"
              )}
              aria-hidden="true"
            />
            <span>Board</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "list"}
            onClick={() => onViewChange("list")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer",
              activeView === "list"
                ? "bg-[#1C1C1F] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            )}
          >
            <List
              className={cn(
                "h-3.5 w-3.5",
                activeView === "list" ? "text-[#FF6B00]" : "text-current"
              )}
              aria-hidden="true"
            />
            <span>List</span>
          </button>
        </div>

        {canWrite && (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onCreateClick}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Task</span>
          </Button>
        )}
      </div>
    </section>
  );
}
