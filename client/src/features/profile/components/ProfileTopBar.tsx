"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export function ProfileTopBar() {
  return (
    <header className="h-16 shrink-0 border-b border-[#27272A] bg-[#0F0F10]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6">
        <Link href="/workspaces" className="inline-flex items-center">
          <Logo />
        </Link>

        <Link
          href="/workspaces"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-[#A1A1AA] transition-colors hover:bg-[#161618] hover:text-[#F4F4F5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Workspace</span>
        </Link>
      </div>
    </header>
  );
}
