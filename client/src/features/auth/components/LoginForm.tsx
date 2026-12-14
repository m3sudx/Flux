"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import {
  getSafeRedirectPath,
  type OAuthProvider,
} from "@/features/auth/types/auth.types";

interface LoginFormProps {
  redirectTo?: string;
  initialError?: string;
}

export function LoginForm({ redirectTo, initialError }: LoginFormProps) {
  const router = useRouter();
  const safeRedirect = getSafeRedirectPath(redirectTo);
  const resolvedDestination = safeRedirect ?? "/workspaces";
  const registerHref = safeRedirect
    ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
    : "/register";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ?? null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter both your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.replace(resolvedDestination);
      router.refresh();
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuthSignIn = async (provider: OAuthProvider) => {
    setErrorMessage(null);
    setIsOAuthLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", resolvedDestination);

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: callbackUrl.toString(),
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setIsOAuthLoading(false);
      }
    } catch {
      setErrorMessage("Unable to start Google sign-in. Please try again.");
      setIsOAuthLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="login-heading"
      className="w-full max-w-[420px] bg-[#161618] border border-[#27272A] rounded-[12px] p-8 flex flex-col gap-6"
    >
      <header className="flex flex-col gap-1.5">
        <h1
          id="login-heading"
          className="text-[24px] leading-[32px] tracking-[-0.5px] font-semibold text-[#F4F4F5]"
        >
          Welcome back
        </h1>
        <p className="text-[13px] leading-[18px] text-[#A1A1AA]">
          Sign in to your Flux workspace.
        </p>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2.5 text-[13px] leading-[18px] text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-email"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="maya@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={cn(
              "w-full rounded-lg bg-[#0F0F10] border border-[#27272A] px-3 py-2.5 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/20 transition-colors"
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-password"
            className="text-[12px] leading-[16px] tracking-[0.1px] font-medium text-[#F4F4F5]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-[#0F0F10] border border-[#27272A] px-3 py-2.5 pr-10 text-[13px] leading-[18px] text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/20 transition-colors"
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
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          disabled={isOAuthLoading}
          className="mt-1 w-full"
        >
          Sign In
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
        onClick={() => handleOAuthSignIn("google")}
        className="w-full"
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
          Don&apos;t have an account?
          <Link
            href={registerHref}
            className="font-medium text-[#FF6B00] hover:opacity-90 ml-1 transition-opacity"
          >
            Create one
          </Link>
        </p>
      </footer>
    </section>
  );
}
