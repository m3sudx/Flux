import { cn } from "@/lib/cn";
import type { TaskPriority, WorkspaceRole } from "@/types/api.types";

const priorityStyles: Record<TaskPriority, { label: string; classes: string }> = {
  urgent: {
    label: "Urgent",
    classes: "bg-rose-500/15 text-rose-400 border-rose-500/25",
  },
  high: {
    label: "High",
    classes: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  },
  medium: {
    label: "Medium",
    classes: "bg-sky-500/15 text-sky-400 border-sky-500/25",
  },
  low: {
    label: "Low",
    classes: "bg-zinc-500/15 text-zinc-400 border-zinc-500/25",
  },
};

const roleStyles: Record<WorkspaceRole, { label: string; classes: string }> = {
  owner: {
    label: "Owner",
    classes: "bg-[#FF6B00]/15 text-[#FF6B00] border-[#FF6B00]/30",
  },
  admin: {
    label: "Admin",
    classes: "bg-sky-500/15 text-sky-400 border-sky-500/25",
  },
  member: {
    label: "Member",
    classes: "bg-zinc-800 text-zinc-300 border-[#27272A]",
  },
  viewer: {
    label: "Viewer",
    classes: "bg-transparent text-[#A1A1AA] border-[#27272A]",
  },
};

export function PriorityBadge({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  const style = priorityStyles[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
        style.classes,
        className
      )}
    >
      {style.label}
    </span>
  );
}

export function RoleBadge({
  role,
  className,
}: {
  role: WorkspaceRole;
  className?: string;
}) {
  const style = roleStyles[role];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
        style.classes,
        className
      )}
    >
      {style.label}
    </span>
  );
}