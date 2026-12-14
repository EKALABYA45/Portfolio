import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import { validateEnquiryPayload } from '@/lib/enquiryValidation';
import {
  getPublicClientIp,
  checkEnquiryRateLimit,
} from '@/lib/enquiryRateLimit';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  // Honeypot check: bots filling hidden "website" field get a silent no-op success
  if (typeof body?.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const clientIp = getPublicClientIp(request);
  const limit = checkEnquiryRateLimit(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many enquiries sent recently. Please wait a few minutes and try again.',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    );
  }

  const check = validateEnquiryPayload(body);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    await connectDB();
    const created = await Enquiry.create({
      ...check.data,
      status: 'new',
      note: '',
    });

    return NextResponse.json(
      { ok: true, id: String(created._id) },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/enquiries] Error:', err?.message);
    return NextResponse.json(
      { error: 'Unable to save your enquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
