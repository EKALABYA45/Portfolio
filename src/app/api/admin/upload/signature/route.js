import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import {
  validateUploadRequest,
  createSignedUploadParams,
} from '@/lib/cloudinary';

const ALLOWED_FOLDERS = new Set([
  'portfolio/posts',
  'portfolio/projects',
  'portfolio/media',
]);

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim() : '';
  const fileSize = Number(body?.fileSize);
  const requestedFolder =
    typeof body?.folder === 'string' && ALLOWED_FOLDERS.has(body.folder.trim())
      ? body.folder.trim()
      : 'portfolio/posts';

  const check = validateUploadRequest({ mimeType, fileSize });
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    const signed = createSignedUploadParams({
      folder: requestedFolder,
      resourceType: check.resourceType,
    });
    return NextResponse.json({
      ...signed,
      mediaType: check.mediaType,
    });
  } catch (err) {
    console.error('[upload/signature] Error:', err?.message);
    return NextResponse.json(
      { error: 'Unable to sign upload request. Check Cloudinary credentials.' },
      { status: 500 }
    );
  }
}
