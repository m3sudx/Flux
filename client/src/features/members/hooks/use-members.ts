"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWorkspaceInvitation,
  getWorkspaceInvitations,
  getWorkspaceMembers,
  removeWorkspaceMember,
  revokeWorkspaceInvitation,
  updateMemberRole,
} from "../api/members.api";
import type {
  InviteMemberDto,
  UpdateMemberRoleDto,
} from "../types/member.types";

export const memberKeys = {
  all: (workspaceId: string) => ["workspaces", workspaceId, "members"] as const,
  invitations: (workspaceId: string) =>
    ["workspaces", workspaceId, "invitations"] as const,
};

export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: memberKeys.all(workspaceId),
    queryFn: () => getWorkspaceMembers(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useWorkspaceInvitations(
  workspaceId: string,
  enabled: boolean
) {
  return useQuery({
    queryKey: memberKeys.invitations(workspaceId),
    queryFn: () => getWorkspaceInvitations(workspaceId),
    enabled: Boolean(workspaceId) && enabled,
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: InviteMemberDto) =>
      createWorkspaceInvitation(workspaceId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.invitations(workspaceId),
      });
    },
  });
}

export function useUpdateMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      dto,
    }: {
      userId: string;
      dto: UpdateMemberRoleDto;
    }) => updateMemberRole(workspaceId, userId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.all(workspaceId),
      });
    },
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => removeWorkspaceMember(workspaceId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.all(workspaceId),
      });
    },
  });
}

export function useRevokeInvitation(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      revokeWorkspaceInvitation(workspaceId, invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: memberKeys.invitations(workspaceId),
      });
    },
  });
}