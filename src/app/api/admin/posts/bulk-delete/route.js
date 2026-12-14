import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';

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

  const rawIds = Array.isArray(body?.ids) ? body.ids : [];
  const validIds = rawIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length === 0) {
    return NextResponse.json({ error: 'No valid post IDs provided.' }, { status: 400 });
  }

  try {
    await connectDB();
    const docs = await Post.find({ _id: { $in: validIds } }).lean();
    if (docs.length === 0) {
      return NextResponse.json({ ok: true, deletedCount: 0 });
    }

    const assets = [];
    const slugs = [];
    for (const doc of docs) {
      slugs.push(doc.slug);
      for (const m of doc.media || []) {
        if (m?.publicId) assets.push(m);
      }
    }

    await Post.deleteMany({ _id: { $in: validIds } });

    if (assets.length > 0) {
      await Promise.all(
        assets.map((m) => deleteCloudinaryAsset(m.publicId, m.type))
      );
    }

    revalidatePath('/');
    revalidatePath('/posts');
    for (const slug of slugs) {
      revalidatePath(`/posts/${slug}`);
    }

    return NextResponse.json({ ok: true, deletedCount: docs.length });
  } catch (err) {
    console.error('[POST /api/admin/posts/bulk-delete] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to delete selected posts.' },
      { status: 500 }
    );
  }
}
