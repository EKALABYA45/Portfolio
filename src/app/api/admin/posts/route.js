import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import { validatePostPayload, serializePost } from '@/lib/postsValidation';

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
    const type = searchParams.get('type') || 'all';
    const sort = searchParams.get('sort') || 'newest';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10));

    const filter = {};
    if (status === 'published') filter.published = true;
    if (status === 'draft') filter.published = false;

    if (type === 'photo') filter['media.type'] = 'photo';
    if (type === 'video') filter['media.type'] = 'video';

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { body: regex }, { tags: regex }];
    }

    let sortSpec = { createdAt: -1 };
    if (sort === 'oldest') sortSpec = { createdAt: 1 };
    if (sort === 'title') sortSpec = { title: 1 };
    if (sort === 'pinned') sortSpec = { pinned: -1, createdAt: -1 };

    const [total, docs] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter)
        .sort(sortSpec)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return NextResponse.json({
      posts: docs.map(serializePost),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error('[GET /api/admin/posts] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to load posts from database.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const check = validatePostPayload(body);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    await connectDB();

    const existing = await Post.findOne({ slug: check.data.slug }).select('_id').lean();
    if (existing) {
      return NextResponse.json(
        { error: `A post with slug "${check.data.slug}" already exists. Choose a different slug.` },
        { status: 409 }
      );
    }

    const created = await Post.create(check.data);

    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath(`/posts/${created.slug}`);

    return NextResponse.json(
      { post: serializePost(created.toObject()) },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'A post with that slug already exists.' },
        { status: 409 }
      );
    }
    console.error('[POST /api/admin/posts] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to create post.' },
      { status: 500 }
    );
  }
}
