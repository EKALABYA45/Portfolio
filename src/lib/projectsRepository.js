import { connectDB } from './db.js';
import Project from '../models/Project.js';
import { portfolioData } from '../data/portfolio.js';

function serializeProject(doc) {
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
  };
}

export function getSeedProjectPayloads() {
  const combined = [
    ...portfolioData.featuredProjects,
    ...portfolioData.moreProjects,
  ];

  return combined.map((item, idx) => ({
    title: item.title,
    slug: item.slug,
    description: item.description,
    tech: Array.isArray(item.tech) ? item.tech : [],
    githubUrl: item.githubUrl || '',
    liveUrl: item.liveUrl || '',
    imageUrl: item.imageUrl || '',
    imagePublicId: '',
    featured: Boolean(item.featured),
    order: typeof item.order === 'number' ? item.order : idx + 1,
    accent: item.accent === 'purple' ? 'purple' : 'teal',
  }));
}

/**
 * Seeds existing projects into MongoDB using slug-based upserts ($setOnInsert)
 * so repeated runs never create duplicates and never overwrite later admin edits.
 */
export async function seedProjectsIfEmpty({ forceCheck = false } = {}) {
  await connectDB();

  const existingCount = await Project.countDocuments();
  if (existingCount > 0 && !forceCheck) {
    return { seeded: false, insertedCount: 0, totalCount: existingCount };
  }

  const payloads = getSeedProjectPayloads();
  const operations = payloads.map((doc) => ({
    updateOne: {
      filter: { slug: doc.slug },
      update: { $setOnInsert: doc },
      upsert: true,
    },
  }));

  const result = await Project.bulkWrite(operations, { ordered: false });
  const totalCount = await Project.countDocuments();

  return {
    seeded: true,
    insertedCount: result.upsertedCount || 0,
    totalCount,
  };
}

export async function getPublicProjects() {
  try {
    await connectDB();
    await seedProjectsIfEmpty();

    const docs = await Project.find({})
      .sort({ order: 1, createdAt: 1 })
      .lean();

    const allProjects = docs.map(serializeProject);
    const featuredOnly = allProjects.filter((p) => p.featured);
    const featuredProjects =
      featuredOnly.length > 0 ? featuredOnly : allProjects.slice(0, 3);

    return {
      allProjects,
      featuredProjects,
      totalCount: allProjects.length,
      fromDatabase: true,
      error: null,
    };
  } catch (err) {
    console.error('[projectsRepository] Falling back to static data:', err?.message);
    const fallbackAll = getSeedProjectPayloads().map((p, idx) => ({
      id: `fallback-${idx + 1}`,
      ...p,
    }));
    const fallbackFeatured = fallbackAll.filter((p) => p.featured);

    return {
      allProjects: fallbackAll,
      featuredProjects: fallbackFeatured,
      totalCount: fallbackAll.length,
      fromDatabase: false,
      error: 'Unable to load projects from database right now.',
    };
  }
}
