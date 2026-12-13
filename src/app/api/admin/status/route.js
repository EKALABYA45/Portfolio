import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { pingMongoDB } from '@/lib/db';
import { pingCloudinary } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [mongo, cloudinary] = await Promise.all([
    pingMongoDB(),
    pingCloudinary(),
  ]);

  return NextResponse.json({
    mongo,
    cloudinary,
    checkedAt: new Date().toISOString(),
  });
}
