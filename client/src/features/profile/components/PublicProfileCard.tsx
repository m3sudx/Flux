"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import {
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
} from "../hooks/use-profile";
import type { UserProfile } from "../types/profile.types";

const MAX_BIO_LENGTH = 280;
const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg"]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getInitials(fullName: string, email: string): string {
  const source = fullName.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function PublicProfileForm({ profile }: { profile: UserProfile }) {
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isEmailEditorOpen, setIsEmailEditorOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const displayedAvatar = previewUrl ?? avatarUrl;
  const initials = getInitials(fullName, profile.email);
  const isDirty =
    fullName.trim() !== (profile.full_name ?? "").trim() ||
    bio.trim() !== (profile.bio ?? "").trim() ||
    avatarUrl !== profile.avatar_url;

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFeedback(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setFeedback({
        type: "error",
        message: "Please select a PNG or JPG image.",
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setFeedback({
        type: "error",
        message: "Avatar image must be 2MB or smaller.",
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    try {
      const publicUrl = await uploadAvatar.mutateAsync(file);
      await updateProfile.mutateAsync({
        full_name: fullName.trim() || profile.full_name || profile.email.split("@")[0],
        bio: bio.trim() || null,
        avatar_url: publicUrl,
      });
      setAvatarUrl(publicUrl);
      setPreviewUrl(null);
      setFeedback({
        type: "success",
        message: "Avatar updated successfully.",
      });
    } catch (err) {
      setPreviewUrl(null);
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to upload avatar.",
      });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setFeedback({
        type: "error",
        message: "Full name is required.",
      });
      return;
    }

    try {
      const updated = await updateProfile.mutateAsync({
        full_name: trimmedName,
        bio: bio.trim() || null,
        ...(avatarUrl !== profile.avatar_url ? { avatar_url: avatarUrl } : {}),
      });
      setFullName(updated.full_name ?? trimmedName);
      setBio(updated.bio ?? "");
      setAvatarUrl(updated.avatar_url ?? avatarUrl);
      setFeedback({
        type: "success",
        message: "Profile changes saved.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Unable to save profile changes.",
      });
    }
  };

  const handleCancelEmailChange = () => {
    setIsEmailEditorOpen(false);
    setNewEmail("");
    setEmailFeedback(null);
  };

  const handleRequestEmailChange = async () => {
    setEmailFeedback(null);
    const trimmedEmail = newEmail.trim().toLowerCase();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailFeedback({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (trimmedEmail === profile.email.trim().toLowerCase()) {
      setEmailFeedback({
        type: "error",
        message: "New email address must be different from your current email.",
      });
      return;
    }

    setIsChangingEmail(true);
    try {
      const supabase = createClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", "/settings/profile");

      const { error } = await supabase.auth.updateUser(
        { email: trimmedEmail },
        { emailRedirectTo: callbackUrl.toString() }
      );

      if (error) {
        setEmailFeedback({
          type: "error",
          message: error.message,
        });
        return;
      }

      setEmailFeedback({
        type: "success",
        message:
          "Verification email sent. Check your inbox to confirm your new email address.",
      });
      setNewEmail("");
    } catch {
      setEmailFeedback({
        type: "error",
        message: "Unable to send verification email. Please try again.",
      });
    } finally {
      setIsChangingEmail(false);
    }
  };

  return (
    <section
      aria-labelledby="public-profile-heading"
      className="flex flex-col gap-5 rounded-[12px] border border-[#27272A] bg-[#161618] p-6"
    >
      <h2
        id="public-profile-heading"
        className="text-[15px] font-semibold leading-[22px] tracking-[-0.15px] text-[#F4F4F5]"
      >
        Public Profile
      </h2>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "success"
              ? "flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
              : "flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          }
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Avatar Row */}
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#27272A] bg-[#1C1C1F] text-[18px] font-semibold text-[#F4F4F5]">
          {displayedAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayedAvatar}
              alt={fullName || "User avatar"}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
          {uploadAvatar.isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <Loader2 className="h-4 w-4 animate-spin text-[#FF6B00]" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleAvatarChange}
              className="hidden"
              aria-label="Upload avatar image"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={uploadAvatar.isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              Change Avatar
            </Button>
          </div>
          <span className="text-[11px] leading-[14px] text-[#A1A1AA]">
            Recommended 256x256px PNG or JPG.
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-full-name"
            className="text-[12px] font-medium leading-[16px] text-[#F4F4F5]"
          >
            Full Name
          </label>
          <input
            id="profile-full-name"
            type="text"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="profile-bio"
              className="text-[12px] font-medium leading-[16px] text-[#F4F4F5]"
            >
              Bio
            </label>
            <span className="font-mono text-[11px] leading-[14px] text-[#A1A1AA] tabular-nums">
              {bio.length} / {MAX_BIO_LENGTH}
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={MAX_BIO_LENGTH}
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, MAX_BIO_LENGTH))}
            placeholder="Tell your team a bit about what you work on..."
            className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0F0F10] p-3 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="profile-email"
              className="text-[12px] font-medium leading-[16px] text-[#F4F4F5]"
            >
              Email Address
            </label>
            {!isEmailEditorOpen && (
              <button
                type="button"
                onClick={() => {
                  setIsEmailEditorOpen(true);
                  setEmailFeedback(null);
                }}
                className="text-[12px] font-medium text-[#FF6B00] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Change email
              </button>
            )}
          </div>
          <div className="relative flex items-center">
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              aria-readonly="true"
              className="w-full cursor-default rounded-lg border border-[#27272A] bg-[#0F0F10] px-3 py-2 pr-36 text-[13px] leading-[18px] text-[#A1A1AA] focus:border-[#27272A] focus:outline-none focus:ring-0"
            />
            <span className="pointer-events-none absolute right-2.5 inline-flex items-center rounded border border-[#27272A] bg-[#1C1C1F] px-2 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
              Managed by Auth
            </span>
          </div>

          {isEmailEditorOpen && (
            <div className="mt-2 flex flex-col gap-3 rounded-lg border border-[#27272A] bg-[#0F0F10] p-3.5">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="profile-new-email"
                  className="text-[12px] font-medium text-[#F4F4F5]"
                >
                  New Email Address
                </label>
                <p className="text-[11px] text-[#A1A1AA]">
                  We&apos;ll send a verification link to confirm this change.
                </p>
              </div>

              {emailFeedback && (
                <div
                  role={emailFeedback.type === "error" ? "alert" : "status"}
                  className={
                    emailFeedback.type === "success"
                      ? "flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
                      : "flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
                  }
                >
                  {emailFeedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{emailFeedback.message}</span>
                </div>
              )}

              <input
                id="profile-new-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleRequestEmailChange();
                  }
                }}
                placeholder="new-email@company.com"
                autoComplete="email"
                className="w-full rounded-lg border border-[#27272A] bg-[#161618] px-3 py-2 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA]/60 transition-colors focus:border-[#FF6B00] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20"
              />

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEmailChange}
                  disabled={isChangingEmail}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={isChangingEmail}
                  onClick={handleRequestEmailChange}
                >
                  Send Verification
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={updateProfile.isPending}
            disabled={!isDirty || updateProfile.isPending || uploadAvatar.isPending}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </section>
  );
}

export function PublicProfileCard() {
  const { data: profile, isLoading, isError } = useProfile();

  if (isLoading) {
    return (
      <section className="h-[430px] animate-pulse rounded-[12px] border border-[#27272A] bg-[#161618] p-6" />
    );
  }

  if (isError || !profile) {
    return (
      <section
        role="alert"
        className="rounded-[12px] border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-300"
      >
        Unable to load your profile right now. Please refresh and try again.
      </section>
    );
  }

  return (
    <PublicProfileForm
      key={`${profile.id}-${profile.updated_at ?? ""}`}
      profile={profile}
    />
  );
}
