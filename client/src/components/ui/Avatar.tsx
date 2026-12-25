"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  alt?: string;
  title?: string;
  size?: AvatarSize;
  fallbackText?: string;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-[11px]",
  lg: "h-9 w-9 text-xs",
  xl: "h-16 w-16 text-[18px]",
};

export function getUserInitials(
  name?: string | null,
  email?: string | null
): string {
  const source = (name?.trim() || email?.split("@")[0] || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Avatar({
  src,
  name,
  email,
  alt,
  title,
  size = "md",
  fallbackText,
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const validSrc = src && src.trim() && failedSrc !== src ? src.trim() : null;
  const label = alt || name?.trim() || email || "User avatar";
  const initials = fallbackText ?? getUserInitials(name, email);

  if (validSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={validSrc}
        alt={label}
        title={title ?? label}
        onError={() => setFailedSrc(src ?? null)}
        className={cn(
          "shrink-0 rounded-full border border-[#27272A] bg-[#1C1C1F] object-cover",
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      title={title ?? label}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C1F] font-semibold text-[#F4F4F5] select-none",
        sizeClasses[size],
        className
      )}
    >
      {initials}
    </div>
  );
}
