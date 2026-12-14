import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';

export async function PATCH(request) {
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

  const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds : [];
  if (
    orderedIds.length === 0 ||
    !orderedIds.every((id) => mongoose.Types.ObjectId.isValid(id))
  ) {
    return NextResponse.json(
      { error: 'Valid orderedIds array is required.' },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const ops = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index + 1 } },
      },
    }));

    await Project.bulkWrite(ops);

    revalidatePath('/');
    revalidatePath('/work');

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[PATCH /api/admin/projects/reorder] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to reorder projects.' },
      { status: 500 }
    );
  }
}
