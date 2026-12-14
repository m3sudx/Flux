import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Flux — Create your account",
  description: "Create a Flux account to start organizing projects with AI assistance.",
};

interface RegisterPageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

function getSafeRedirectPath(raw?: string | string[]): string | null {
  if (typeof raw !== "string" || !raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return null;
  }
  return raw;
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;
  const safeRedirect = getSafeRedirectPath(resolvedSearchParams.redirect);

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(safeRedirect ?? "/workspaces");
  }

  return <RegisterForm redirectTo={safeRedirect ?? undefined} />;
}

function RegisterCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[420px] h-[560px] bg-[#161618] border border-[#27272A] rounded-[12px] p-8 animate-pulse"
    />
  );
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0F0F10] text-[#F4F4F5]">
      <header className="px-6 py-5">
        <Link href="/" className="inline-flex items-center">
          <Logo />
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 pb-16">
        <Suspense fallback={<RegisterCardSkeleton />}>
          <RegisterContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
