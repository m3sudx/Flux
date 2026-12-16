"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InviteMemberModal } from "@/features/members/components/InviteMemberModal";
import { MembersListCard } from "@/features/members/components/MembersListCard";
import { PendingInvitationsCard } from "@/features/members/components/PendingInvitationsCard";
import { WorkspaceGeneralSettings } from "@/features/workspaces/components/WorkspaceGeneralSettings";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";

export default function WorkspaceMembersAndSettingsPage() {
  const { workspace, canManageWorkspace } = useWorkspace();
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-ink">
            Members &amp; Settings
          </h1>
          <p className="mt-1 text-xs text-muted">
            Manage workspace members, pending invitations, and general settings.
          </p>
        </div>

        {canManageWorkspace && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setIsInviteOpen(true)}
          >
            <UserPlus className="mr-1.5 h-3.5 w-3.5" />
            Invite Member
          </Button>
        )}
      </div>

      <MembersListCard workspaceId={workspace.id} />

      <PendingInvitationsCard workspaceId={workspace.id} />

      <WorkspaceGeneralSettings />

      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        workspaceId={workspace.id}
      />
    </div>
  );
}