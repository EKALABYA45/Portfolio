import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/adminAuth';
import { connectDB } from '@/lib/db';
import SiteSettings from '@/models/SiteSettings';
import {
  mergeWithDefaultSettings,
  validateSettingsPayload,
} from '@/lib/settingsDefaults';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: 'default' }).lean();
    return NextResponse.json({
      settings: mergeWithDefaultSettings(doc),
    });
  } catch (err) {
    console.error('[GET /api/admin/settings] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to load site settings.' },
      { status: 500 }
    );
  }
}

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

  const check = validateSettingsPayload(body);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: { key: 'default', ...check.data } },
      { new: true, upsert: true }
    ).lean();

    revalidatePath('/');
    revalidatePath('/', 'layout');

    return NextResponse.json({
      settings: mergeWithDefaultSettings(updated),
    });
  } catch (err) {
    console.error('[PATCH /api/admin/settings] Error:', err?.message);
    return NextResponse.json(
      { error: 'Failed to save site settings.' },
      { status: 500 }
    );
  }
}
