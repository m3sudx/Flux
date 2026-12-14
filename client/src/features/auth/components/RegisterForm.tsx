"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

interface RegisterFormProps {
  redirectTo?: string;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeRedirectPath(raw?: string): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return null;
  }
  return raw;
}

export function RegisterForm({ redirectTo }: RegisterFormProps) {
  const router = useRouter();
  const safeRedirect = getSafeRedirectPath(redirectTo);
  const loginHref = safeRedirect
    ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
    : "/login";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const buildCallbackUrl = () => {
    const url = new URL("/auth/callback", window.location.origin);
    if (safeRedirect) {
      url.searchParams.set("redirect", safeRedirect);
    }
    return url.toString();
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid work email address.";
    }

    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
          emailRedirectTo: buildCallbackUrl(),
        },
      });

      if (error) {
        setFormError(error.message);
        return;
      }

      if (data.session) {
        router.replace(safeRedirect ?? "/workspaces");
        router.refresh();
        return;
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setFormError("An account with this email already exists. Please sign in instead.");
        return;
      }

      setConfirmationEmail(trimmedEmail);
    } catch {
      setFormError("Something went wrong while creating your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setIsOAuthLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: buildCallbackUrl(),
        },
      });

      if (error) {
        setFormError(error.message);
        setIsOAuthLoading(false);
      }
    } catch {
      setFormError("Unable to start Google sign-in. Please try again.");
      setIsOAuthLoading(false);
    }
  };

  if (confirmationEmail) {
    return (
      <section
        aria-labelledby="check-inbox-heading"
        className="w-full max-w-[420px] bg-[#161618] border border-[#27272A] rounded-[12px] p-8 flex flex-col gap-6"
      >
        <div className="w-11 h-11 rounded-[10px] bg-[#2A1609] border border-[#FF6B00]/30 flex items-center justify-center text-[#FF6B00]">
          <MailCheck className="w-5 h-5" aria-hidden="true" />
        </div>

        <header className="flex flex-col gap-2">
          <h1
            id="check-inbox-heading"
            className="text-[24px] leading-[32px] tracking-[-0.5px] font-semibold text-[#F4F4F5]"
          >
            Check your inbox
          </h1>
          <p className="text-[13px] leading-[20px] text-[#A1A1AA]">
            We sent a verification link to{" "}
            <span className="font-mono text-[12px] font-medium text-[#F4F4F5] bg-[#0F0F10] border border-[#27272A] px-1.5 py-0.5 rounded break-all">
              {confirmationEmail}
            </span>
            . Click the link in that email to verify your account and continue to Flux.
          </p>
        </header>

        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={() => router.push(loginHref)}
          className="w-full"
        >
          Back to sign in
        </Button>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="register-heading"
      className="w-full max-w-[420px] bg-[#161618] border border-[#27272A] rounded-[12px] p-8 flex flex-col gap-6"
    >
      <header className="flex flex-col gap-1.5">
        <h1
          id="register-heading"
          className="text-[24px] leading-[32px] tracking-[-0.5px] font-semibold text-[#F4F4F5]"
        >
          Create your Flux account
        </h1>
        <p className="text-[13px] leading-[18px] text-[#A1A1AA]">
          Start organizing projects with AI assistance.
        </p>
      </header>

      {formError && (
        <div
          role="alert"
          className="rounded-lg bg-[#2D1219] border border-rose-500/30 px-3 py-2.5 text-[13px] leading-[18px] text-[#FDA4AF]"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="full-name"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Full Name
          </label>
          <input
            id="full-name"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="Maya Lin"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className={cn(
              "w-full rounded-lg bg-[#0F0F10] border px-3 py-2.5 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 transition-colors",
              fieldErrors.fullName
                ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-[#27272A] focus:border-[#FF6B00] focus:ring-[#FF6B00]/20"
            )}
          />
          {fieldErrors.fullName && (
            <p className="text-[12px] leading-[16px] text-rose-400">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="work-email"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Work Email
          </label>
          <input
            id="work-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="maya@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            className={cn(
              "w-full rounded-lg bg-[#0F0F10] border px-3 py-2.5 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 transition-colors",
              fieldErrors.email
                ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-[#27272A] focus:border-[#FF6B00] focus:ring-[#FF6B00]/20"
            )}
          />
          {fieldErrors.email && (
            <p className="text-[12px] leading-[16px] text-rose-400">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError("password");
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              className={cn(
                "w-full rounded-lg bg-[#0F0F10] border px-3 py-2.5 pr-10 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 transition-colors",
                fieldErrors.password
                  ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-[#27272A] focus:border-[#FF6B00] focus:ring-[#FF6B00]/20"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-[12px] leading-[16px] text-rose-400">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirm-password"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError("confirmPassword");
              }}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              className={cn(
                "w-full rounded-lg bg-[#0F0F10] border px-3 py-2.5 pr-10 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 transition-colors",
                fieldErrors.confirmPassword
                  ? "border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-[#27272A] focus:border-[#FF6B00] focus:ring-[#FF6B00]/20"
              )}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide confirm password" : "Show confirm password"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded inline-flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="text-[12px] leading-[16px] text-rose-400">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          disabled={isOAuthLoading}
          className="mt-1 w-full"
        >
          Create Account
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <div className="flex-1 border-t border-[#27272A]" />
        <span className="font-mono text-[11px] leading-[14px] font-medium text-[#A1A1AA]">
          OR
        </span>
        <div className="flex-1 border-t border-[#27272A]" />
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        isLoading={isOAuthLoading}
        disabled={isSubmitting}
        onClick={handleGoogleSignIn}
        className="w-full bg-[#0F0F10] hover:bg-[#1E1E22] border-[#27272A]"
      >
        {!isOAuthLoading && (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.225 1.16-3.25 0-6.005-2.19-6.99-5.14H1.01v3.14C3.025 21.15 7.215 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.01 14.01A7.2 7.2 0 0 1 4.63 12c0-.7.13-1.38.38-2.01V6.85H1.01A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.01 5.15l4-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.215 0 3.025 2.85 1.01 6.85l4 3.14c.985-2.95 3.74-5.14 6.99-5.14Z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </Button>

      <footer className="text-center pt-1">
        <p className="text-[13px] leading-[18px] text-[#A1A1AA]">
          Already have an account?
          <Link
            href={loginHref}
            className="font-medium text-[#FF6B00] hover:opacity-90 ml-1 transition-opacity"
          >
            Sign in
          </Link>
        </p>
      </footer>
    </section>
  );
}
