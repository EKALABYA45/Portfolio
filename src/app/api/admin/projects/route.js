import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import { seedProjectsIfEmpty } from '@/lib/projectsRepository';
import { validateProjectPayload, serializeProject } from '@/lib/projectsValidation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    await seedProjectsIfEmpty();

    const docs = await Project.find({})
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({
      projects: docs.map(serializeProject),
    });
  } catch (err) {
    console.error('[GET /api/admin/projects] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to load projects from database.' },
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

  const check = validateProjectPayload(body);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    await connectDB();

    const existing = await Project.findOne({ slug: check.data.slug })
      .select('_id')
      .lean();
    if (existing) {
      return NextResponse.json(
        { error: `A project with slug "${check.data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const lastProject = await Project.findOne({})
      .sort({ order: -1 })
      .select('order')
      .lean();
    const nextOrder =
      typeof lastProject?.order === 'number' ? lastProject.order + 1 : 1;

    const created = await Project.create({
      ...check.data,
      order: nextOrder,
    });

    revalidatePath('/');
    revalidatePath('/work');

    return NextResponse.json(
      { project: serializeProject(created.toObject()) },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'A project with that slug already exists.' },
        { status: 409 }
      );
    }
    console.error('[POST /api/admin/projects] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to create project.' },
      { status: 500 }
    );
  }
}
