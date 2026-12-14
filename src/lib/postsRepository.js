import { unstable_noStore as noStore } from 'next/cache';
import { connectDB } from './db.js';
import Post from '../models/Post.js';
import { serializePost } from './postsValidation.js';

export function optimizeCloudinaryUrl(url, { type = 'photo', width = 1400 } = {}) {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const parts = url.split('/upload/');
  if (parts.length !== 2) return url;

  const [prefix, rest] = parts;
  if (/^(f_auto|q_auto|w_\d+)/.test(rest)) {
    return url;
  }

  const transforms =
    type === 'video'
      ? 'f_auto,q_auto'
      : `f_auto,q_auto,w_${width},c_limit`;

  return `${prefix}/upload/${transforms}/${rest}`;
}

function serializePublicPost(doc) {
  const base = serializePost(doc);
  return {
    ...base,
    thumbnailUrl: base.thumbnailUrl
      ? optimizeCloudinaryUrl(base.thumbnailUrl, {
          type: base.thumbnailType === 'video' ? 'video' : 'photo',
          width: 900,
        })
      : '',
    media: base.media.map((m) => ({
      ...m,
      optimizedUrl: optimizeCloudinaryUrl(m.url, {
        type: m.type,
        width: m.type === 'video' ? undefined : 1600,
      }),
      thumbUrl: optimizeCloudinaryUrl(m.url, {
        type: m.type,
        width: 900,
      }),
    })),
  };
}

export async function getPublicPosts({ limit = 50 } = {}) {
  noStore();
  try {
    await connectDB();
    const docs = await Post.find({ published: true })
      .sort({ pinned: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return {
      posts: docs.map(serializePublicPost),
      error: null,
    };
  } catch (err) {
    console.error('[postsRepository] Error loading public posts:', err?.message);
    return {
      posts: [],
      error: 'Unable to load posts from database right now.',
    };
  }
}

export async function getPublicPostBySlug(slug) {
  noStore();
  if (!slug || typeof slug !== 'string') {
    return { post: null, error: null };
  }

  try {
    await connectDB();
    const doc = await Post.findOne({
      slug: slug.toLowerCase().trim(),
      published: true,
    }).lean();

    if (!doc) {
      return { post: null, error: null };
    }

    return {
      post: serializePublicPost(doc),
      error: null,
    };
  } catch (err) {
    console.error('[postsRepository] Error loading post by slug:', err?.message);
    return {
      post: null,
      error: 'Unable to load post from database right now.',
    };
  }
}
