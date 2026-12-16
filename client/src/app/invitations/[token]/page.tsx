import { InvitationAcceptCard } from "@/features/invitations/components/InvitationAcceptCard";

interface InvitationPageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitationAcceptPage({
  params,
}: InvitationPageProps) {
  const { token } = await params;

  return <InvitationAcceptCard token={token} />;
}