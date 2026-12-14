import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { configureCloudinary, deleteCloudinaryAsset } from '@/lib/cloudinary';
import { connectDB } from '@/lib/db';
import Post from '@/models/Post';
import Project from '@/models/Project';
import { optimizeCloudinaryUrl } from '@/lib/postsRepository';

export const dynamic = 'force-dynamic';

async function fetchUsageIndex() {
  const usageMap = new Map(); // key: publicId or url -> array of { kind, id, title, slug }

  const addRef = (key, ref) => {
    if (!key) return;
    const list = usageMap.get(key) || [];
    if (!list.some((item) => item.kind === ref.kind && item.id === ref.id)) {
      list.push(ref);
      usageMap.set(key, list);
    }
  };

  const [posts, projects] = await Promise.all([
    Post.find({}).select('title slug media').lean(),
    Project.find({}).select('title slug imageUrl imagePublicId').lean(),
  ]);

  for (const post of posts) {
    const ref = {
      kind: 'post',
      id: String(post._id),
      title: post.title,
      slug: post.slug,
    };
    for (const m of post.media || []) {
      if (m?.publicId) addRef(m.publicId, ref);
      if (m?.url) addRef(m.url, ref);
    }
  }

  for (const proj of projects) {
    const ref = {
      kind: 'project',
      id: String(proj._id),
      title: proj.title,
      slug: proj.slug,
    };
    if (proj.imagePublicId) addRef(proj.imagePublicId, ref);
    if (proj.imageUrl) addRef(proj.imageUrl, ref);
  }

  return usageMap;
}

export async function GET(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const filterType = searchParams.get('type') || 'all';

    const client = configureCloudinary();
    await connectDB();

    const [usageMap, imageRes, videoRes] = await Promise.all([
      fetchUsageIndex(),
      filterType === 'video'
        ? Promise.resolve({ resources: [] })
        : client.api
            .resources({
              type: 'upload',
              prefix: 'portfolio',
              resource_type: 'image',
              max_results: 100,
            })
            .catch(() => ({ resources: [] })),
      filterType === 'photo'
        ? Promise.resolve({ resources: [] })
        : client.api
            .resources({
              type: 'upload',
              prefix: 'portfolio',
              resource_type: 'video',
              max_results: 100,
            })
            .catch(() => ({ resources: [] })),
    ]);

    const items = [];
    const seenIds = new Set();

    const pushResource = (r, mediaType) => {
      if (!r?.public_id || seenIds.has(r.public_id)) return;
      seenIds.add(r.public_id);

      const usedIn =
        usageMap.get(r.public_id) || usageMap.get(r.secure_url) || [];

      items.push({
        publicId: r.public_id,
        type: mediaType,
        url: r.secure_url,
        thumbUrl: optimizeCloudinaryUrl(r.secure_url, {
          type: mediaType,
          width: 700,
        }),
        format: r.format || '',
        bytes: r.bytes || 0,
        width: r.width || 0,
        height: r.height || 0,
        createdAt: r.created_at || null,
        usedIn,
      });
    };

    for (const r of imageRes.resources || []) pushResource(r, 'photo');
    for (const r of videoRes.resources || []) pushResource(r, 'video');

    items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[GET /api/admin/media] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to load media library.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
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

  const publicId = typeof body?.publicId === 'string' ? body.publicId.trim() : '';
  const type = body?.type === 'video' ? 'video' : 'photo';

  if (!publicId) {
    return NextResponse.json({ error: 'publicId is required.' }, { status: 400 });
  }

  try {
    await connectDB();

    const [usedInPost, usedInProject] = await Promise.all([
      Post.findOne({ 'media.publicId': publicId }).select('title').lean(),
      Project.findOne({ imagePublicId: publicId }).select('title').lean(),
    ]);

    if (usedInPost || usedInProject) {
      const refs = [];
      if (usedInPost) refs.push(`Post "${usedInPost.title}"`);
      if (usedInProject) refs.push(`Project "${usedInProject.title}"`);
      return NextResponse.json(
        {
          error: `Cannot delete file because it is used in ${refs.join(' and ')}.`,
          inUse: true,
        },
        { status: 409 }
      );
    }

    await deleteCloudinaryAsset(publicId, type);

    return NextResponse.json({ ok: true, publicId });
  } catch (err) {
    console.error('[DELETE /api/admin/media] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to delete media file.' },
      { status: 500 }
    );
  }
}
