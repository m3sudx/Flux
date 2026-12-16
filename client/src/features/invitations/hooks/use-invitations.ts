"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { workspaceKeys } from "@/features/workspaces/hooks/use-workspaces";
import { ApiClientError } from "@/lib/api-client";
import { acceptWorkspaceInvitation } from "../api/invitations.api";
import type { NormalizedInvitationError } from "../types/invitation.types";

export function classifyInvitationError(
  error: unknown
): NormalizedInvitationError {
  if (error instanceof ApiClientError) {
    const lowerMessage = error.message.toLowerCase();

    if (error.status === 401) {
      return {
        kind: "unauthenticated",
        message: "Your session has expired. Please sign in to accept this invitation.",
      };
    }

    if (
      error.status === 403 ||
      lowerMessage.includes("email") ||
      lowerMessage.includes("different account")
    ) {
      return {
        kind: "email_mismatch",
        message:
          error.message ||
          "This invitation was sent to a different email address than the account you are currently signed into.",
      };
    }

    if (
      error.status === 400 ||
      error.status === 404 ||
      error.status === 410 ||
      lowerMessage.includes("expired") ||
      lowerMessage.includes("revoked") ||
      lowerMessage.includes("invalid") ||
      lowerMessage.includes("already")
    ) {
      return {
        kind: "invalid_or_expired",
        message:
          error.message ||
          "This invitation link is invalid, has already been accepted, or has expired.",
      };
    }

    return {
      kind: "generic",
      message: error.message,
    };
  }

  return {
    kind: "generic",
    message:
      error instanceof Error
        ? error.message
        : "Something went wrong while accepting the invitation.",
  };
}

export function useAcceptInvitation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => acceptWorkspaceInvitation(token),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      router.replace(`/workspaces/${result.workspace_id}`);
    },
  });
}