"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { EmptyWorkspaceOnboarding } from "@/features/workspaces/components/EmptyWorkspaceOnboarding";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";

export default function WorkspacesResolverPage() {
  const router = useRouter();
  const { data: workspaces, isLoading, isError } = useWorkspaces();

  useEffect(() => {
    if (workspaces && workspaces.length > 0) {
      router.replace(`/workspaces/${workspaces[0].id}`);
    }
  }, [workspaces, router]);

  if (isLoading || (workspaces && workspaces.length > 0)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas px-4 text-center">
        <p className="text-sm text-rose-400">
          Could not load your workspaces. Check your connection or sign in
          again.
        </p>
      </div>
    );
  }

  return <EmptyWorkspaceOnboarding />;
}