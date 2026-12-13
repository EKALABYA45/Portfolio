import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'em_admin_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 2; // 2 hours

function getSecret() {
  return process.env.SESSION_SECRET || '';
}

function getPasscode() {
  return process.env.ADMIN_PASSCODE || '';
}

export function isAuthConfigured() {
  return Boolean(getSecret() && getPasscode());
}

export function verifyPasscodeConstantTime(input) {
  const expected = getPasscode();
  if (!expected || typeof input !== 'string') return false;

  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

export function createSessionToken() {
  const secret = getSecret();
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured');
  }

  const now = Date.now();
  const payload = {
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL_SECONDS * 1000,
    nonce: crypto.randomBytes(12).toString('hex'),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  const secret = getSecret();
  if (!secret || !token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    );
    if (
      payload?.role !== 'admin' ||
      typeof payload?.exp !== 'number' ||
      payload.exp <= Date.now()
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}
