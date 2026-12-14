import type { Session, User } from "@supabase/supabase-js";

export type OAuthProvider = "google" | "github";

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Validates that a redirect target is a safe relative internal path
 * (starts with "/" and not "//" or "/\"), preventing open-redirect attacks.
 */
export function getSafeRedirectPath(
  raw?: string | string[] | null
): string | null {
  if (typeof raw !== "string" || !raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return null;
  }
  return raw;
}
