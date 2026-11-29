import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sheet2Vault',
  description: 'Personal home asset inventory, serial number ledger, and 1-click insurance claim dossier engine backed by Google Sheets.',
  icons: {
    icon: '/brand/sheet2suite-icon.svg',
    shortcut: '/brand/sheet2suite-icon.svg',
  },
};

export default function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
