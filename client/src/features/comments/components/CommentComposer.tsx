"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";

interface CommentComposerProps {
  isSubmitting: boolean;
  onSubmit: (content: string) => Promise<void>;
}

export function CommentComposer({
  isSubmitting,
  onSubmit,
}: CommentComposerProps) {
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const trimmed = content.trim();

  async function submitDraft() {
    if (!trimmed || isSubmitting) return;

    setErrorMessage(null);
    try {
      await onSubmit(trimmed);
      setContent("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to post comment."
      );
    }
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submitDraft();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void submitDraft();
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-2 pt-1">
      <textarea
        rows={3}
        maxLength={4000}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          if (errorMessage) setErrorMessage(null);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Write a comment..."
        aria-label="Write a comment"
        disabled={isSubmitting}
        className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2.5 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] disabled:opacity-60"
      />

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-[#A1A1AA]">
          Ctrl/⌘ + Enter to send
        </span>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isSubmitting}
          disabled={!trimmed}
        >
          Comment
        </Button>
      </div>
    </form>
  );
}