import { slugify } from './postsValidation.js';

export function isValidOptionalHttpUrl(raw) {
  if (raw === undefined || raw === null) return true;
  const trimmed = String(raw).trim();
  if (!trimmed) return true;

  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname) &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function sanitizeTechList(rawTech) {
  const list = Array.isArray(rawTech)
    ? rawTech
    : typeof rawTech === 'string'
    ? rawTech.split(',')
    : [];

  const seen = new Set();
  const result = [];
  for (const item of list) {
    const clean = String(item || '').trim().slice(0, 40);
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result.slice(0, 20);
}

export function validateProjectPayload(raw) {
  const title = typeof raw?.title === 'string' ? raw.title.trim() : '';
  const description = typeof raw?.description === 'string' ? raw.description.trim() : '';
  const rawSlug = typeof raw?.slug === 'string' ? raw.slug.trim() : '';
  const slug = slugify(rawSlug || title);

  const githubUrl = typeof raw?.githubUrl === 'string' ? raw.githubUrl.trim() : '';
  const liveUrl = typeof raw?.liveUrl === 'string' ? raw.liveUrl.trim() : '';
  const imageUrl = typeof raw?.imageUrl === 'string' ? raw.imageUrl.trim() : '';
  const imagePublicId =
    typeof raw?.imagePublicId === 'string' ? raw.imagePublicId.trim() : '';

  if (!title || title.length < 2) {
    return { valid: false, error: 'Project title is required (at least 2 characters).' };
  }
  if (!slug || slug.length < 2) {
    return { valid: false, error: 'A valid project slug is required.' };
  }
  if (!description || description.length < 10) {
    return { valid: false, error: 'Project description is required (at least 10 characters).' };
  }
  if (!isValidOptionalHttpUrl(githubUrl)) {
    return {
      valid: false,
      error: 'GitHub link must be a valid http:// or https:// URL.',
    };
  }
  if (!isValidOptionalHttpUrl(liveUrl)) {
    return {
      valid: false,
      error: 'Live link must be a valid http:// or https:// URL.',
    };
  }
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return { valid: false, error: 'Thumbnail URL must be a valid http/https URL.' };
  }

  const tech = sanitizeTechList(raw?.tech);
  const accent = raw?.accent === 'purple' ? 'purple' : 'teal';

  return {
    valid: true,
    data: {
      title: title.slice(0, 160),
      slug,
      description: description.slice(0, 1200),
      tech,
      githubUrl,
      liveUrl,
      imageUrl,
      imagePublicId: imageUrl ? imagePublicId : '',
      featured: Boolean(raw?.featured),
      accent,
    },
  };
}

export function serializeProject(doc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    tech: Array.isArray(doc.tech) ? doc.tech : [],
    githubUrl: doc.githubUrl || '',
    liveUrl: doc.liveUrl || '',
    imageUrl: doc.imageUrl || '',
    imagePublicId: doc.imagePublicId || '',
    featured: Boolean(doc.featured),
    order: typeof doc.order === 'number' ? doc.order : 0,
    accent: doc.accent === 'purple' ? 'purple' : 'teal',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}
