import React from 'react';
import type { Metadata } from 'next';
import InviteLandingClient from '@/components/invite/InviteLandingClient';

export const metadata: Metadata = {
  title: "You're Invited to Sheet2Vow — Complimentary Pro Access",
  description:
    'Claim your complimentary Sheet2Vow Pro wedding planning workspace — visual seating charts, budget tracker, guest RSVPs, and day-of timelines backed 100% privately by your own Google Drive.',
  openGraph: {
    title: "You're Invited to Sheet2Vow — Complimentary Pro Access",
    description:
      'A personal wedding planning gift: claim your free Sheet2Vow Pro workspace backed 100% privately by your own Google Drive.',
    type: 'website',
  },
};

export default async function VipInvitePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <InviteLandingClient code={code} />;
}
