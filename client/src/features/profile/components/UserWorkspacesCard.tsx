"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";

export function UserWorkspacesCard() {
  const { data: workspaces, isLoading, isError } = useWorkspaces();
  const count = workspaces?.length ?? 0;

  return (
    <section
      aria-labelledby="workspaces-heading"
      className="flex flex-col gap-4 rounded-[12px] border border-[#27272A] bg-[#161618] p-6"
    >
      <div className="flex items-center gap-2">
        <h2
          id="workspaces-heading"
          className="text-[15px] font-semibold leading-[22px] tracking-[-0.15px] text-[#F4F4F5]"
        >
          Your Workspaces
        </h2>
        <span className="inline-flex items-center rounded border border-[#27272A] bg-[#1C1C1F] px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[14px] text-[#A1A1AA] tabular-nums">
          {count}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <div className="h-10 animate-pulse rounded-lg bg-[#1C1C1F]" />
          <div className="h-10 animate-pulse rounded-lg bg-[#1C1C1F]" />
        </div>
      ) : isError ? (
        <p className="text-xs text-rose-400">
          Unable to load your workspaces right now.
        </p>
      ) : !workspaces || workspaces.length === 0 ? (
        <p className="text-[13px] text-[#A1A1AA]">
          You are not a member of any workspaces yet.
        </p>
      ) : (
        <div className="divide-y divide-[#27272A]">
          {workspaces.map((workspace) => (
            <div
              key={workspace.id}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="truncate text-[14px] font-medium text-[#F4F4F5]">
                  {workspace.name}
                </span>
                <RoleBadge role={workspace.role} />
              </div>

              <Link
                href={`/workspaces/${workspace.id}`}
                className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
