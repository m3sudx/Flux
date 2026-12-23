"use client";

import { useState, type KeyboardEvent } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { TaskComment } from "../types/comment.types";

interface CommentItemProps {
  comment: TaskComment;
  canEdit: boolean;
  canDelete: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  onUpdate: (commentId: string, content: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}

function getInitials(name: string | null, email: string): string {
  const source = (name || email.split("@")[0] || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatFullTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function CommentItem({
  comment,
  canEdit,
  canDelete,
  isUpdating,
  isDeleting,
  onUpdate,
  onDelete,
}: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const authorName =
    comment.author.full_name?.trim() || comment.author.email || "Team member";

  const createdMs = new Date(comment.created_at).getTime();
  const updatedMs = new Date(comment.updated_at).getTime();
  const isEdited =
    !Number.isNaN(createdMs) &&
    !Number.isNaN(updatedMs) &&
    updatedMs - createdMs > 1000;

  function startEditing() {
    setDraft(comment.content);
    setConfirmDelete(false);
    setErrorMessage(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraft(comment.content);
    setErrorMessage(null);
    setIsEditing(false);
  }

  async function saveEdit() {
    const trimmed = draft.trim();
    if (!trimmed) {
      setErrorMessage("Comment cannot be empty.");
      return;
    }

    if (trimmed === comment.content) {
      setIsEditing(false);
      return;
    }

    setErrorMessage(null);
    try {
      await onUpdate(comment.id, trimmed);
      setIsEditing(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update comment."
      );
    }
  }

  function handleEditKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void saveEdit();
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.nativeEvent.stopPropagation();
      cancelEditing();
    }
  }

  async function handleConfirmDelete() {
    setErrorMessage(null);
    try {
      await onDelete(comment.id);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to delete comment."
      );
      setConfirmDelete(false);
    }
  }

  return (
    <article className="group rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 transition-colors hover:border-[#3F3F46]">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {comment.author.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={comment.author.avatar_url}
              alt={authorName}
              className="h-6 w-6 shrink-0 rounded-full border border-[#27272A] object-cover"
            />
          ) : (
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1E1E22] text-[10px] font-semibold text-[#F4F4F5]">
              {getInitials(comment.author.full_name, comment.author.email)}
            </div>
          )}

          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="truncate text-[12px] font-medium text-[#F4F4F5]">
              {authorName}
            </span>
            <time
              dateTime={comment.created_at}
              title={formatFullTimestamp(comment.created_at)}
              className="font-mono text-[10px] tabular-nums text-[#A1A1AA]"
            >
              {formatRelativeTime(comment.created_at)}
            </time>
            {isEdited && (
              <span
                title={`Edited ${formatFullTimestamp(comment.updated_at)}`}
                className="font-mono text-[10px] text-[#A1A1AA]/80"
              >
                (edited)
              </span>
            )}
          </div>
        </div>

        {(canEdit || canDelete) && !isEditing && !confirmDelete && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-70 transition-opacity hover:opacity-100 focus-within:opacity-100 group-hover:opacity-100">
            {canEdit && (
              <button
                type="button"
                aria-label="Edit comment"
                title="Edit comment"
                onClick={startEditing}
                className="rounded p-1 text-[#A1A1AA] transition-colors hover:bg-[#1E1E22] hover:text-[#F4F4F5] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                aria-label="Delete comment"
                title="Delete comment"
                onClick={() => {
                  setErrorMessage(null);
                  setConfirmDelete(true);
                }}
                className="rounded p-1 text-[#A1A1AA] transition-colors hover:bg-[#2D1219] hover:text-[#F43F5E] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Inline Delete Confirmation */}
      {confirmDelete && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-2">
          <span className="text-[11px] text-rose-200">Delete this comment?</span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDeleting}
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={() => void handleConfirmDelete()}
            >
              Confirm
            </Button>
          </div>
        </div>
      )}

      {/* Body or Inline Edit Mode */}
      {isEditing ? (
        <div className="mt-2.5 space-y-2">
          <textarea
            rows={3}
            autoFocus
            maxLength={4000}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            onKeyDown={handleEditKeyDown}
            disabled={isUpdating}
            aria-label="Edit comment"
            className="w-full resize-none rounded-lg border border-[#FF6B00] bg-[#161618] px-2.5 py-2 text-[13px] leading-[18px] text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-[#A1A1AA]">
              Esc cancel · Ctrl/⌘ + Enter save
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUpdating}
                onClick={cancelEditing}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isUpdating}
                disabled={!draft.trim()}
                onClick={() => void saveEdit()}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-2 pl-8 text-[13px] leading-[18px] whitespace-pre-wrap break-words text-[#F4F4F5]">
          {comment.content}
        </p>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-300"
        >
          {errorMessage}
        </div>
      )}
    </article>
  );
}