"use client";

import { useEffect, useState, type ReactNode } from "react";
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
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { useWorkspace } from "../hooks/use-workspace-context";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

interface AppShellProps {
  projectsSlot?: ReactNode;
  children: ReactNode;
}

interface SidebarUser {
  name: string;
  email: string;
  initials: string;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AppShell({ projectsSlot, children }: AppShellProps) {
  const pathname = usePathname();
  const { workspace } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<SidebarUser>({
    name: "Flux Member",
    email: "",
    initials: "FM",
  });

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      const email = user.email ?? "";
      const fullName =
        (user.user_metadata?.full_name as string | undefined) ||
        email.split("@")[0] ||
        "Flux Member";

      setCurrentUser({
        name: fullName,
        email,
        initials: getInitials(fullName, email),
      });
    });
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
    <div className="flex h-full flex-col bg-[#161618]">
      {/* Top Workspace Switcher */}
      <div className="flex items-center justify-between gap-1 border-b border-[#27272A] p-3">
        <div className="min-w-0 flex-1">
          <WorkspaceSwitcher />
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Collapse sidebar"
          className="hidden rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#1C1C1F] hover:text-[#F4F4F5] lg:inline-flex"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Middle Slot: Teammate's Projects Sidebar List */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {projectsSlot ?? (
          <div className="px-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              Projects
            </p>
            <p className="mt-2 text-xs text-[#A1A1AA]/70">
              Select or create a project to manage tasks.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Workspace Links + Profile Footer */}
      <div className="border-t border-[#27272A] p-3">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "border-l-2 border-[#FF6B00] bg-[#1C1C1F] text-[#F4F4F5]"
                    : "text-[#A1A1AA] hover:bg-[#1C1C1F]/70 hover:text-[#F4F4F5]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-[#FF6B00]" : "text-[#A1A1AA]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="my-2.5 border-t border-[#27272A]" />

        <Link
          href="/settings/profile"
          className="flex items-center gap-2.5 rounded-lg p-2 transition-colors hover:bg-[#1C1C1F]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C1F] font-mono text-xs font-semibold text-[#F4F4F5]">
            {currentUser.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#F4F4F5]">
              {currentUser.name}
            </p>
            {currentUser.email && (
              <p className="truncate text-[11px] text-[#A1A1AA]">
                {currentUser.email}
              </p>
            )}
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0F0F10] text-[#F4F4F5]">
      {/* Desktop Left Sidebar */}
      {!collapsed && (
        <aside className="hidden w-[240px] shrink-0 border-r border-[#27272A] lg:block">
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
          <aside className="relative z-10 h-full w-[240px] border-r border-[#27272A]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-2 top-3 z-20 rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#1C1C1F] hover:text-[#F4F4F5]"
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
        <div className="flex items-center gap-2 border-b border-[#27272A] bg-[#0F0F10] px-4 py-2 lg:border-none lg:px-6 lg:pt-3 lg:pb-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#161618] hover:text-[#F4F4F5] lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              className="hidden items-center gap-1.5 rounded-md border border-[#27272A] bg-[#161618] px-2.5 py-1 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] lg:inline-flex"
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