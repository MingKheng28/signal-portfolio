import type { Metadata } from 'next';
import { Dashboard } from '@/components/dashboard/dashboard';

export const metadata: Metadata = {
  title: 'Dashboard — owner console',
  description: 'Manage portfolio content, messages, career match reports and traffic.',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <Dashboard />;
}
