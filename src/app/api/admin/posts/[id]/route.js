import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';
import { validatePostPayload, serializePost } from '@/lib/postsValidation';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }

  try {
    await connectDB();
    const doc = await Post.findById(id).lean();
    if (!doc) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }
    return NextResponse.json({ post: serializePost(doc) });
  } catch (err) {
    console.error('[GET /api/admin/posts/[id]] Error:', err?.message);
    return NextResponse.json({ error: 'Failed to load post.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  try {
    await connectDB();
    const existing = await Post.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const prevSlug = existing.slug;

    // Fast toggle mode when only published or pinned flags are sent
    const keys = Object.keys(body || {});
    const isToggleOnly =
      keys.length > 0 && keys.every((k) => k === 'published' || k === 'pinned');

    if (isToggleOnly) {
      if (typeof body.published === 'boolean') {
        existing.published = body.published;
      }
      if (typeof body.pinned === 'boolean') {
        existing.pinned = body.pinned;
      }
      await existing.save();

      revalidatePath('/');
      revalidatePath('/posts');
      revalidatePath(`/posts/${existing.slug}`);

      return NextResponse.json({ post: serializePost(existing.toObject()) });
    }

    // Full post update
    const check = validatePostPayload(body);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    if (check.data.slug !== existing.slug) {
      const conflict = await Post.findOne({
        slug: check.data.slug,
        _id: { $ne: existing._id },
      })
        .select('_id')
        .lean();
      if (conflict) {
        return NextResponse.json(
          { error: `Slug "${check.data.slug}" is already used by another post.` },
          { status: 409 }
        );
      }
    }

    // Delete any previously saved Cloudinary media removed in this edit
    const nextPublicIds = new Set(
      check.data.media.map((m) => m.publicId).filter(Boolean)
    );
    const removedAssets = (existing.media || []).filter(
      (m) => m.publicId && !nextPublicIds.has(m.publicId)
    );

    Object.assign(existing, check.data);
    await existing.save();

    if (removedAssets.length > 0) {
      await Promise.all(
        removedAssets.map((m) => deleteCloudinaryAsset(m.publicId, m.type))
      );
    }

    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath(`/posts/${prevSlug}`);
    revalidatePath(`/posts/${existing.slug}`);

    return NextResponse.json({ post: serializePost(existing.toObject()) });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'A post with that slug already exists.' },
        { status: 409 }
      );
    }
    console.error('[PATCH /api/admin/posts/[id]] Error:', err?.message);
    return NextResponse.json({ error: 'Failed to update post.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }

  try {
    await connectDB();
    const doc = await Post.findByIdAndDelete(id).lean();
    if (!doc) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const media = Array.isArray(doc.media) ? doc.media : [];
    const assetsToDelete = media.filter((m) => m?.publicId);
    if (assetsToDelete.length > 0) {
      await Promise.all(
        assetsToDelete.map((m) => deleteCloudinaryAsset(m.publicId, m.type))
      );
    }

    revalidatePath('/');
    revalidatePath('/posts');
    revalidatePath(`/posts/${doc.slug}`);

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/posts/[id]] Error:', err?.message);
    return NextResponse.json({ error: 'Failed to delete post.' }, { status: 500 });
  }
}
