import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import { serializeEnquiry } from '@/lib/enquiryValidation';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') || '').trim();
    const status = searchParams.get('status') || 'all';

    const filter = {};
    if (status === 'new' || status === 'contacted' || status === 'closed') {
      filter.status = status;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { contact: regex },
        { type: regex },
        { message: regex },
      ];
    }

    const [docs, totalCount, newCount, contactedCount, closedCount] =
      await Promise.all([
        Enquiry.find(filter).sort({ createdAt: -1 }).lean(),
        Enquiry.countDocuments(),
        Enquiry.countDocuments({ status: 'new' }),
        Enquiry.countDocuments({ status: 'contacted' }),
        Enquiry.countDocuments({ status: 'closed' }),
      ]);

    return NextResponse.json({
      enquiries: docs.map(serializeEnquiry),
      counts: {
        all: totalCount,
        new: newCount,
        contacted: contactedCount,
        closed: closedCount,
      },
    });
  } catch (err) {
    console.error('[GET /api/admin/enquiries] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to load enquiries.' },
      { status: 500 }
    );
  }
}
