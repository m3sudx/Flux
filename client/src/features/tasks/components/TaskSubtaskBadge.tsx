import { ListChecks } from "lucide-react";
import { cn } from "@/lib/cn";

interface TaskSubtaskBadgeProps {
  completed: number;
  total: number;
  showBar?: boolean;
  className?: string;
}

export function TaskSubtaskBadge({
  completed,
  total,
  showBar = false,
  className,
}: TaskSubtaskBadgeProps) {
  if (total <= 0) return null;

  const isComplete = completed >= total;
  const percent = Math.min(100, Math.round((completed / total) * 100));

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px] tabular-nums",
          isComplete
            ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
            : "border-[#27272A] bg-[#0F0F10] text-[#A1A1AA]"
        )}
      >
        <ListChecks
          className={cn(
            "h-3 w-3 shrink-0",
            isComplete ? "text-[#10B981]" : "text-[#A1A1AA]"
          )}
          aria-hidden="true"
        />
        <span>
          {completed}/{total}
        </span>
      </span>

      {showBar && (
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#27272A]">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              isComplete ? "bg-[#10B981]" : "bg-[#FF6B00]"
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
