"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  History,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { useWorkspace } from "../hooks/use-workspace-context";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

interface AppShellProps {
  projectsSlot?: ReactNode;
  children: ReactNode;
}

export function AppShell({ projectsSlot, children }: AppShellProps) {
  const pathname = usePathname();
  const { workspace } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: profile } = useProfile();

  const currentUserEmail = profile?.email ?? "";
  const currentUserName =
    profile?.full_name?.trim() ||
    currentUserEmail.split("@")[0] ||
    "Flux Member";
  const currentUserAvatarUrl = profile?.avatar_url ?? null;

  const navItems = [
    {
      label: "AI History",
      href: `/workspaces/${workspace.id}/ai-history`,
      icon: History,
    },
    {
      label: "Members & Settings",
      href: `/workspaces/${workspace.id}/members`,
      icon: SlidersHorizontal,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      {/* Top Workspace Switcher */}
      <div className="flex items-center justify-between gap-1 border-b border-border p-3">
        <div className="min-w-0 flex-1">
          <WorkspaceSwitcher />
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Collapse sidebar"
          className="hidden rounded-md p-1.5 text-muted hover:bg-elevated hover:text-ink lg:inline-flex"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Middle Slot: Teammate's Projects Sidebar List */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {projectsSlot ?? (
          <div className="px-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Projects
            </p>
            <p className="mt-2 text-xs text-muted/70">
              Select or create a project to manage tasks.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Workspace Links + Profile Footer */}
      <div className="border-t border-border p-3">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "border-l-2 border-accent bg-elevated text-ink"
                    : "text-muted hover:bg-elevated/70 hover:text-ink"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-accent" : "text-muted"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="my-2.5 border-t border-border" />

        <Link
          href="/settings/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-elevated"
        >
          <Avatar
            src={currentUserAvatarUrl}
            name={currentUserName}
            email={currentUserEmail}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-ink">
              {currentUserName}
            </p>
            {currentUserEmail && (
              <p className="truncate text-[11px] text-muted">
                {currentUserEmail}
              </p>
            )}
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Left Sidebar */}
      {!collapsed && (
        <aside className="hidden w-60 shrink-0 border-r border-border lg:block">
          <div className="sticky top-0 h-screen">{sidebarContent}</div>
        </aside>
      )}

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-60 border-r border-border">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-2 top-3 z-20 rounded-md p-1.5 text-muted hover:bg-elevated hover:text-ink"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Strip (Mobile Menu / Desktop Re-expand Button) */}
        <div className="flex items-center gap-2 border-b border-border bg-canvas px-4 py-2 lg:border-none lg:px-6 lg:pt-3 lg:pb-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex rounded-md p-1.5 text-muted hover:bg-surface hover:text-ink lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="hidden items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted hover:text-ink lg:inline-flex"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span>{workspace.name}</span>
            </button>
          )}
        </div>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}