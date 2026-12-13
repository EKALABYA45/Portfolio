import { getAdminSession } from '@/lib/adminAuth';
import AdminLockedGate from '@/components/Admin/AdminLockedGate';
import AdminShell from '@/components/Admin/AdminShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Dashboard — Ekalabya Meher',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLockedGate />;
  }

  return <AdminShell sessionExp={session.exp}>{children}</AdminShell>;
}
