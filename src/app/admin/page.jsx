import { getAdminSession } from '@/lib/adminAuth';
import AdminLockedGate from '@/components/Admin/AdminLockedGate';
import AdminDashboardShell from '@/components/Admin/AdminDashboardShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Dashboard — Ekalabya Meher',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLockedGate />;
  }

  return <AdminDashboardShell sessionExp={session.exp} />;
}
