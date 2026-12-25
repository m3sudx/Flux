"use client";

import { useMemo } from "react";
import { AlertCircle, MessageSquare, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useWorkspaceMembers } from "@/features/members/hooks/use-members";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspace-context";
import {
  useCreateComment,
  useDeleteComment,
  useTaskComments,
  useUpdateComment,
} from "../hooks/use-comments";
import type { CommentAuthor, TaskComment } from "../types/comment.types";
import { CommentComposer } from "./CommentComposer";
import { CommentItem } from "./CommentItem";

interface TaskCommentsSectionProps {
  taskId: string;
  currentUserId?: string | null;
}

export function TaskCommentsSection({
  taskId,
  currentUserId = null,
}: TaskCommentsSectionProps) {
  const { workspace, role } = useWorkspace();
  const canWrite = role !== "viewer";
  const isAdminOrOwner = role === "owner" || role === "admin";

  const { data: members } = useWorkspaceMembers(workspace.id);
  const {
    data: rawComments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTaskComments(workspace.id, taskId);

  const createMutation = useCreateComment(workspace.id, taskId);
  const updateMutation = useUpdateComment(workspace.id, taskId);
  const deleteMutation = useDeleteComment(workspace.id, taskId);

  const memberMap = useMemo(() => {
    const map = new Map<string, CommentAuthor>();
    members?.forEach((member) => {
      const profile = member.profile as {
        full_name?: string | null;
        email?: string;
        avatar_url?: string | null;
      };
      map.set(member.user_id, {
        id: member.user_id,
        full_name: profile.full_name ?? null,
        email: profile.email ?? "",
        avatar_url: profile.avatar_url ?? null,
      });
    });
    return map;
  }, [members]);

  const comments: TaskComment[] = useMemo(() => {
    return rawComments.map((comment) => {
      const fallback = memberMap.get(comment.user_id);
      if (!fallback) return comment;
      if (comment.author.full_name || comment.author.email) {
        return comment.author.avatar_url
          ? comment
          : {
              ...comment,
              author: {
                ...comment.author,
                avatar_url: fallback.avatar_url,
              },
            };
      }
      return { ...comment, author: fallback };
    });
  }, [rawComments, memberMap]);

  async function handleCreate(content: string) {
    await createMutation.mutateAsync({ content });
  }

  async function handleUpdate(commentId: string, content: string) {
    await updateMutation.mutateAsync({ commentId, dto: { content } });
  }

  async function handleDelete(commentId: string) {
    await deleteMutation.mutateAsync(commentId);
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Count Bar */}
      <div className="flex items-center gap-2">
        <MessageSquare
          className="h-3.5 w-3.5 text-[#A1A1AA]"
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {/* Loading / Error / Empty / Feed */}
      {isLoading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-3"
            >
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-[#1E1E22]" />
                <div className="h-3 w-28 rounded bg-[#1E1E22]" />
              </div>
              <div className="mt-2.5 ml-8 h-3 w-3/4 rounded bg-[#1E1E22]" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-4 text-center"
        >
          <AlertCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <p className="text-xs text-rose-200">
            {error instanceof Error
              ? error.message
              : "Failed to load comments."}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void refetch()}
          >
            <RotateCcw className="mr-1.5 h-3 w-3" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#27272A] bg-[#0F0F10]/60 px-4 py-4 text-center text-xs text-[#A1A1AA]">
          {canWrite
            ? "No comments yet. Start the discussion below."
            : "No comments on this task."}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {comments.map((comment) => {
            const isAuthor =
              Boolean(currentUserId) &&
              (comment.user_id === currentUserId ||
                comment.author.id === currentUserId);

            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                canEdit={canWrite && isAuthor}
                canDelete={canWrite && (isAuthor || isAdminOrOwner)}
                isUpdating={
                  updateMutation.isPending &&
                  updateMutation.variables?.commentId === comment.id
                }
                isDeleting={
                  deleteMutation.isPending &&
                  deleteMutation.variables === comment.id
                }
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            );
          })}
        </div>
      )}

      {/* Composer (hidden for viewers) */}
      {canWrite && (
        <CommentComposer
          isSubmitting={createMutation.isPending}
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}