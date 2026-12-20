import type { Metadata } from "next";
import { ProfileTopBar } from "@/features/profile/components/ProfileTopBar";
import { PublicProfileCard } from "@/features/profile/components/PublicProfileCard";
import { SignOutCard } from "@/features/profile/components/SignOutCard";
import { UserWorkspacesCard } from "@/features/profile/components/UserWorkspacesCard";

export const metadata: Metadata = {
  title: "Flux — Profile Settings",
  description: "Manage your personal identity across Flux workspaces.",
};

export default function ProfileSettingsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0F0F10] text-[#F4F4F5]">
      <ProfileTopBar />

      <main className="flex-1 px-6 pb-16">
        <div className="mx-auto mt-10 flex w-full max-w-[680px] flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h1 className="text-[24px] font-semibold leading-[32px] tracking-[-0.5px] text-[#F4F4F5]">
              Profile Settings
            </h1>
            <p className="text-[13px] leading-[18px] text-[#A1A1AA]">
              Manage your personal identity across Flux workspaces.
            </p>
          </header>

          <PublicProfileCard />
          <UserWorkspacesCard />
          <SignOutCard />
        </div>
      </main>
    </div>
  );
}
