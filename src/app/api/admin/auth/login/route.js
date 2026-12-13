import { NextResponse } from 'next/server';
import {
  isAuthConfigured,
  verifyPasscodeConstantTime,
  createSessionToken,
  getSessionCookieOptions,
} from '@/lib/adminAuth';
import {
  getClientKey,
  checkAuthRateLimit,
  recordFailedAttempt,
  clearFailedAttempts,
} from '@/lib/authAttempts';

export async function POST(request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Server authentication is not configured.' },
      { status: 500 }
    );
  }

  const clientKey = getClientKey(request);
  const limit = checkAuthRateLimit(clientKey);

  if (limit.blocked) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return NextResponse.json(
      {
        error: `Too many wrong attempts. Locked for ${mins} minute${mins === 1 ? '' : 's'}.`,
        blocked: true,
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds) },
      }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
  if (!passcode.trim()) {
    return NextResponse.json({ error: 'Passcode is required.' }, { status: 400 });
  }

  const valid = verifyPasscodeConstantTime(passcode);
  if (!valid) {
    const result = recordFailedAttempt(clientKey);
    if (result.blocked) {
      return NextResponse.json(
        {
          error: 'Too many wrong attempts. Locked for 15 minutes.',
          blocked: true,
          retryAfterSeconds: result.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(result.retryAfterSeconds) },
        }
      );
    }

    return NextResponse.json(
      {
        error: `Invalid passcode. ${result.remainingAttempts} attempt${
          result.remainingAttempts === 1 ? '' : 's'
        } remaining.`,
        remainingAttempts: result.remainingAttempts,
      },
      { status: 401 }
    );
  }

  clearFailedAttempts(clientKey);

  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...getSessionCookieOptions(),
    value: token,
  });

  return response;
}
