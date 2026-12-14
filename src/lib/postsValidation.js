export function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180);
}

export function sanitizePostMedia(media) {
  if (!Array.isArray(media)) return [];
  const cleaned = [];

  for (const item of media) {
    if (!item || typeof item !== 'object') continue;
    const type = item.type === 'video' ? 'video' : item.type === 'photo' ? 'photo' : null;
    const url = typeof item.url === 'string' ? item.url.trim() : '';
    if (!type || !url || !/^https?:\/\//i.test(url)) continue;

    cleaned.push({
      type,
      url,
      publicId: typeof item.publicId === 'string' ? item.publicId.trim() : '',
      size: typeof item.size === 'number' && Number.isFinite(item.size) && item.size >= 0 ? item.size : 0,
      poster: typeof item.poster === 'string' ? item.poster.trim() : '',
      alt: typeof item.alt === 'string' ? item.alt.trim().slice(0, 240) : '',
      caption: typeof item.caption === 'string' ? item.caption.trim().slice(0, 240) : '',
    });
  }

  return cleaned;
}

export function sanitizeTags(tags) {
  const list = Array.isArray(tags)
    ? tags
    : typeof tags === 'string'
    ? tags.split(',')
    : [];

  const seen = new Set();
  const result = [];
  for (const raw of list) {
    const tag = String(raw || '').trim().replace(/^#/, '').slice(0, 40);
    const key = tag.toLowerCase();
    if (tag && !seen.has(key)) {
      seen.add(key);
      result.push(tag);
    }
  }
  return result.slice(0, 15);
}

export function validatePostPayload(raw) {
  const title = typeof raw?.title === 'string' ? raw.title.trim() : '';
  const body = typeof raw?.body === 'string' ? raw.body.trim() : '';
  const rawSlug = typeof raw?.slug === 'string' ? raw.slug.trim() : '';
  const slug = slugify(rawSlug || title);
  const excerptInput = typeof raw?.excerpt === 'string' ? raw.excerpt.trim() : '';
  const excerpt =
    excerptInput ||
    body.replace(/\s+/g, ' ').slice(0, 220) + (body.length > 220 ? '...' : '');

  if (!title || title.length < 2) {
    return { valid: false, error: 'Title is required (at least 2 characters).' };
  }
  if (!slug || slug.length < 2) {
    return { valid: false, error: 'A valid URL slug is required.' };
  }
  if (!body || body.length < 10) {
    return { valid: false, error: 'Description/body is required (at least 10 characters).' };
  }

  const media = sanitizePostMedia(raw?.media);
  const tags = sanitizeTags(raw?.tags);
  const rawCover = Number(raw?.coverIndex);
  const coverIndex =
    Number.isInteger(rawCover) && rawCover >= 0 && rawCover < media.length
      ? rawCover
      : 0;

  return {
    valid: true,
    data: {
      title: title.slice(0, 200),
      slug,
      excerpt: excerpt.slice(0, 400),
      body,
      media,
      coverIndex,
      tags,
      published: Boolean(raw?.published),
      pinned: Boolean(raw?.pinned),
    },
  };
}

export function serializePost(doc) {
  const media = Array.isArray(doc.media)
    ? doc.media.map((m) => ({
        type: m.type,
        url: m.url,
        publicId: m.publicId || '',
        size: typeof m.size === 'number' ? m.size : 0,
        poster: m.poster || '',
        alt: m.alt || '',
        caption: m.caption || '',
      }))
    : [];

  const hasPhoto = media.some((m) => m.type === 'photo');
  const hasVideo = media.some((m) => m.type === 'video');
  const mediaSummaryType =
    hasPhoto && hasVideo ? 'Mixed' : hasVideo ? 'Video' : hasPhoto ? 'Photo' : 'Text';

  const coverIndex =
    typeof doc.coverIndex === 'number' &&
    doc.coverIndex >= 0 &&
    doc.coverIndex < media.length
      ? doc.coverIndex
      : 0;
  const cover = media[coverIndex] || media[0] || null;

  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt || '',
    body: doc.body,
    media,
    coverIndex,
    mediaSummaryType,
    thumbnailUrl: cover?.poster || cover?.url || '',
    thumbnailType: cover?.type || 'text',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    published: Boolean(doc.published),
    pinned: Boolean(doc.pinned),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}
