import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import Post from '@/models/Post';
import Enquiry from '@/models/Enquiry';
import { seedProjectsIfEmpty } from '@/lib/projectsRepository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    await seedProjectsIfEmpty();

    const [
      totalPosts,
      publishedPosts,
      draftPosts,
      totalProjects,
      newEnquiries,
      latestPostDocs,
      latestEnquiryDocs,
    ] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ published: true }),
      Post.countDocuments({ published: false }),
      Project.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Post.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title slug published pinned tags media coverIndex createdAt')
        .lean(),
      Enquiry.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name contact type budget status createdAt')
        .lean(),
    ]);

    const latestPosts = latestPostDocs.map((p) => {
      const media = Array.isArray(p.media) ? p.media : [];
      const cover = media[p.coverIndex || 0] || media[0] || null;
      return {
        id: String(p._id),
        title: p.title,
        slug: p.slug,
        published: Boolean(p.published),
        pinned: Boolean(p.pinned),
        tags: Array.isArray(p.tags) ? p.tags : [],
        mediaType: cover?.type || 'text',
        thumbnailUrl: cover?.poster || cover?.url || '',
        createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
      };
    });

    const latestEnquiries = latestEnquiryDocs.map((e) => ({
      id: String(e._id),
      name: e.name,
      contact: e.contact,
      type: e.type,
      budget: e.budget,
      status: e.status || 'new',
      createdAt: e.createdAt ? new Date(e.createdAt).toISOString() : null,
    }));

    return NextResponse.json({
      counts: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalProjects,
        newEnquiries,
      },
      latestPosts,
      latestEnquiries,
    });
  } catch (err) {
    console.error('[api/admin/overview] Error:', err?.message);
    return NextResponse.json(
      { error: 'Unable to load dashboard overview from database.' },
      { status: 500 }
    );
  }
}
