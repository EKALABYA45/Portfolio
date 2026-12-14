import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import { serializeEnquiry } from '@/lib/enquiryValidation';

const ALLOWED_STATUSES = new Set(['new', 'contacted', 'closed']);

export async function PATCH(request, { params }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const updates = {};
  if (typeof body?.status === 'string') {
    if (!ALLOWED_STATUSES.has(body.status)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
    }
    updates.status = body.status;
  }
  if (typeof body?.note === 'string') {
    updates.note = body.note.trim().slice(0, 2000);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ enquiry: serializeEnquiry(updated) });
  } catch (err) {
    console.error('[PATCH /api/admin/enquiries/[id]] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to update enquiry.' },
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
    return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Enquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('[DELETE /api/admin/enquiries/[id]] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to delete enquiry.' },
      { status: 500 }
    );
  }
}
