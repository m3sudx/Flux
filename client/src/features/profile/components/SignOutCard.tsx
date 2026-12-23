"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { createClient } from "@/lib/supabase/client";

export function SignOutCard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      queryClient.clear();
      setConfirmOpen(false);
      router.replace("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <section
        aria-labelledby="account-session-heading"
        className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#27272A] bg-[#161618] p-6"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <h2
            id="account-session-heading"
            className="text-[15px] font-semibold leading-[22px] tracking-[-0.15px] text-[#F4F4F5]"
          >
            Sign Out
          </h2>
          <p className="text-[13px] leading-[18px] text-[#A1A1AA]">
            End your current authenticated session on this browser
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => setConfirmOpen(true)}
          className="shrink-0 hover:border-rose-500/40 hover:text-rose-300"
        >
          Sign Out
        </Button>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!isSigningOut) setConfirmOpen(false);
        }}
        title="Confirm Sign Out"
        maxWidthClass="max-w-[420px]"
      >
        <div className="flex flex-col gap-5">
          <p className="text-[13px] leading-[20px] text-[#A1A1AA]">
          Are you sure you want to sign out?

You'll need to sign in again to access your Flux workspace and projects.
          </p>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setConfirmOpen(false)}
              disabled={isSigningOut}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              isLoading={isSigningOut}
              onClick={handleSignOut}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
