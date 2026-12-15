"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { useWorkspace } from "../hooks/use-workspace-context";
import { useWorkspaces } from "../hooks/use-workspaces";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";

export function WorkspaceSwitcher() {
  const router = useRouter();
  const { workspace, role } = useWorkspace();
  const { data: workspaces = [] } = useWorkspaces();

  const [open, setOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  function handleSelectWorkspace(targetId: string) {
    setOpen(false);
    if (targetId !== workspace.id) {
      router.push(`/workspaces/${targetId}`);
    }
  }

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-lg p-2 text-left transition-colors hover:bg-[#1C1C1F]",
            open && "bg-[#1C1C1F]"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo showWordmark={false} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F4F4F5]">
                {workspace.name}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <RoleBadge role={role} className="px-1.5 py-0 text-[10px]" />
              </div>
            </div>
          </div>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-xl border border-[#27272A] bg-[#1C1C1F] p-1.5 shadow-2xl">
            <div className="px-2 py-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Workspaces
              </span>
            </div>

            <div className="max-h-56 space-y-0.5 overflow-y-auto">
              {workspaces.map((item) => {
                const isActive = item.id === workspace.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectWorkspace(item.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                      isActive
                        ? "bg-[#161618] text-[#F4F4F5]"
                        : "text-[#A1A1AA] hover:bg-[#161618]/70 hover:text-[#F4F4F5]"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                        {isActive && (
                          <Check className="h-3.5 w-3.5 text-[#FF6B00]" />
                        )}
                      </span>
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                    <RoleBadge
                      role={item.role}
                      className="shrink-0 px-1.5 py-0 text-[10px]"
                    />
                  </button>
                );
              })}
            </div>

            <div className="my-1.5 border-t border-[#27272A]" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setCreateModalOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#FF6B00] transition-colors hover:bg-[#FF6B00]/10"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Workspace</span>
            </button>
          </div>
        )}
      </div>

      <CreateWorkspaceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </>
  );
}