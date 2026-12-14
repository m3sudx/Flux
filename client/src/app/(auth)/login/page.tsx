import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { getSafeRedirectPath } from "@/features/auth/types/auth.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Flux — Sign in",
  description: "Sign in to your Flux workspace.",
};

interface LoginPageProps {
  searchParams: Promise<{
    redirect?: string | string[];
    error?: string | string[];
  }>;
}

async function LoginContent({
  searchParams,
}: {
  searchParams: LoginPageProps["searchParams"];
}) {
  const resolvedSearchParams = await searchParams;
  const safeRedirect = getSafeRedirectPath(resolvedSearchParams.redirect);
  const errorParam =
    typeof resolvedSearchParams.error === "string"
      ? resolvedSearchParams.error
      : undefined;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(safeRedirect ?? "/workspaces");
  }

  const initialError =
    errorParam === "auth_callback_failed"
      ? "Authentication could not be completed. Please try signing in again."
      : undefined;

  return (
    <LoginForm
      redirectTo={safeRedirect ?? undefined}
      initialError={initialError}
    />
  );
}

function LoginCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[420px] h-[480px] bg-[#161618] border border-[#27272A] rounded-[12px] p-8 animate-pulse"
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0F0F10] text-[#F4F4F5]">
      <header className="px-6 py-5">
        <Link href="/" className="inline-flex items-center">
          <Logo />
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-16">
        <Suspense fallback={<LoginCardSkeleton />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
