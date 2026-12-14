import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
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

  let newEnquiriesCount = 0;
  try {
    await connectDB();
    newEnquiriesCount = await Enquiry.countDocuments({ status: 'new' });
  } catch {
    newEnquiriesCount = 0;
  }

  return (
    <AdminShell
      sessionExp={session.exp}
      initialNewEnquiries={newEnquiriesCount}
    >
      {children}
    </AdminShell>
  );
}
