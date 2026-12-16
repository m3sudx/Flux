"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  LogIn,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { createClient } from "@/lib/supabase/client";
import {
  classifyInvitationError,
  useAcceptInvitation,
} from "../hooks/use-invitations";
import type { NormalizedInvitationError } from "../types/invitation.types";

interface InvitationAcceptCardProps {
  token: string;
}

export function InvitationAcceptCard({ token }: InvitationAcceptCardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [acceptError, setAcceptError] =
    useState<NormalizedInvitationError | null>(null);

  const acceptMutation = useAcceptInvitation();
  const redirectTarget = encodeURIComponent(`/invitations/${token}`);

  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      if (!isMounted) return;
      setUserEmail(data.user?.email ?? null);
      setIsCheckingSession(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAccept() {
    setAcceptError(null);
    try {
      await acceptMutation.mutateAsync(token);
    } catch (err) {
      const classified = classifyInvitationError(err);
      if (classified.kind === "unauthenticated") {
        setUserEmail(null);
      }
      setAcceptError(classified);
    }
  }

  async function handleSwitchAccount() {
    setIsSwitchingAccount(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    queryClient.clear();
    router.push(`/login?redirect=${redirectTarget}`);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F0F10] px-4 py-12">
      <div className="w-full max-w-[440px] rounded-xl border border-[#27272A] bg-[#161618] p-7 shadow-2xl">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        {/* State A: Checking Auth Session */}
        {isCheckingSession ? (
          <div className="flex flex-col items-center justify-center gap-3 py-8">
            <Loader2 className="h-5 w-5 animate-spin text-[#FF6B00]" />
            <p className="text-xs text-[#A1A1AA]">
              Verifying invitation session...
            </p>
          </div>
        ) : !userEmail ? (
          /* State B: Unauthenticated Visitor */
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#1C1C1F] text-[#FF6B00]">
              <MailCheck className="h-5 w-5" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-[#F4F4F5]">
                You&apos;ve been invited to a Flux workspace
              </h1>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Sign in or create an account using the email address that
                received this invitation to join the workspace.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                href={`/login?redirect=${redirectTarget}`}
                className="block"
              >
                <Button type="button" variant="primary" className="w-full">
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In to Accept
                </Button>
              </Link>

              <Link
                href={`/register?redirect=${redirectTarget}`}
                className="block"
              >
                <Button type="button" variant="secondary" className="w-full">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Create an Account
                </Button>
              </Link>
            </div>
          </div>
        ) : acceptError?.kind === "email_mismatch" ? (
          /* State D1: Authenticated with Wrong Email (403) */
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div className="space-y-2">
              <h1 className="text-lg font-semibold text-[#F4F4F5]">
                Account Email Mismatch
              </h1>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                {acceptError.message}
              </p>
              <div className="pt-1">
                <span className="inline-block rounded-md border border-[#27272A] bg-[#0F0F10] px-2.5 py-1 font-mono text-xs text-[#F4F4F5]">
                  Signed in as {userEmail}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                type="button"
                variant="primary"
                className="w-full"
                isLoading={isSwitchingAccount}
                onClick={handleSwitchAccount}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Switch Account
              </Button>

              <Link href="/workspaces" className="block">
                <Button type="button" variant="ghost" className="w-full">
                  Go to my workspaces
                </Button>
              </Link>
            </div>
          </div>
        ) : acceptError?.kind === "invalid_or_expired" ? (
          /* State D2: Expired, Revoked, or Already Accepted (400 / 404 / 410) */
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-[#F4F4F5]">
                Invitation Unavailable
              </h1>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                {acceptError.message}
              </p>
            </div>

            <div className="pt-1">
              <Link href="/workspaces" className="block">
                <Button type="button" variant="secondary" className="w-full">
                  Go to my workspaces
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* State C: Authenticated & Ready to Accept */
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#1C1C1F] text-[#FF6B00]">
              <MailCheck className="h-5 w-5" />
            </div>

            <div className="space-y-2">
              <h1 className="text-lg font-semibold text-[#F4F4F5]">
                Join Workspace
              </h1>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Accept your invitation to gain access to the workspace&apos;s
                projects, Kanban boards, and team collaboration.
              </p>

              <div className="pt-1">
                <span className="inline-block rounded-md border border-[#27272A] bg-[#0F0F10] px-2.5 py-1 font-mono text-xs text-[#F4F4F5]">
                  {userEmail}
                </span>
              </div>
            </div>

            {acceptError && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-left text-xs text-rose-400">
                {acceptError.message}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <Button
                type="button"
                variant="primary"
                className="w-full"
                isLoading={acceptMutation.isPending}
                onClick={handleAccept}
              >
                Accept Invitation
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  disabled={isSwitchingAccount || acceptMutation.isPending}
                  className="text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] disabled:opacity-50"
                >
                  Wrong email? Switch account
                </button>

                <Link
                  href="/workspaces"
                  className="text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
                >
                  My workspaces
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}