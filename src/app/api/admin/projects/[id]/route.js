import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';
import { validateProjectPayload, serializeProject } from '@/lib/projectsValidation';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  try {
    await connectDB();
    const existing = await Project.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    // Quick featured toggle
    const keys = Object.keys(body || {});
    if (keys.length === 1 && keys[0] === 'featured' && typeof body.featured === 'boolean') {
      existing.featured = body.featured;
      await existing.save();

      revalidatePath('/');
      revalidatePath('/work');
      return NextResponse.json({ project: serializeProject(existing.toObject()) });
    }

    const check = validateProjectPayload(body);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    if (check.data.slug !== existing.slug) {
      const conflict = await Project.findOne({
        slug: check.data.slug,
        _id: { $ne: existing._id },
      })
        .select('_id')
        .lean();
      if (conflict) {
        return NextResponse.json(
          { error: `Slug "${check.data.slug}" is already used by another project.` },
          { status: 409 }
        );
      }
    }

    const oldPublicId = existing.imagePublicId || '';
    const nextPublicId = check.data.imagePublicId || '';

    Object.assign(existing, check.data);
    await existing.save();

    // Delete old Cloudinary thumbnail if replaced or removed
    if (oldPublicId && oldPublicId !== nextPublicId) {
      await deleteCloudinaryAsset(oldPublicId, 'photo');
    }

    revalidatePath('/');
    revalidatePath('/work');

    return NextResponse.json({ project: serializeProject(existing.toObject()) });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'A project with that slug already exists.' },
        { status: 409 }
      );
    }
    console.error('[PATCH /api/admin/projects/[id]] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to update project.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Project.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    if (deleted.imagePublicId) {
      await deleteCloudinaryAsset(deleted.imagePublicId, 'photo');
    }

    revalidatePath('/');
    revalidatePath('/work');

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/projects/[id]] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to delete project.' },
      { status: 500 }
    );
  }
}
