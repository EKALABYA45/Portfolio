export const MAX_WRONG_ATTEMPTS = 5;
export const BLOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const store =
  globalThis.__emAuthAttempts || (globalThis.__emAuthAttempts = new Map());

export function getClientKey(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'local-client';
}

export function checkAuthRateLimit(clientKey) {
  const now = Date.now();
  const record = store.get(clientKey);
  if (!record) {
    return { blocked: false, remainingAttempts: MAX_WRONG_ATTEMPTS, retryAfterSeconds: 0 };
  }

  if (record.blockedUntil && record.blockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.blockedUntil - now) / 1000);
    return {
      blocked: true,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  // Block expired — reset window cleanly
  if (record.blockedUntil && record.blockedUntil <= now) {
    store.delete(clientKey);
    return { blocked: false, remainingAttempts: MAX_WRONG_ATTEMPTS, retryAfterSeconds: 0 };
  }

  return {
    blocked: false,
    remainingAttempts: Math.max(0, MAX_WRONG_ATTEMPTS - record.count),
    retryAfterSeconds: 0,
  };
}

export function recordFailedAttempt(clientKey) {
  const now = Date.now();
  const prev = store.get(clientKey) || { count: 0, blockedUntil: 0 };
  const nextCount = prev.count + 1;

  if (nextCount >= MAX_WRONG_ATTEMPTS) {
    const blockedUntil = now + BLOCK_DURATION_MS;
    store.set(clientKey, { count: nextCount, blockedUntil });
    return {
      blocked: true,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(BLOCK_DURATION_MS / 1000),
    };
  }

  store.set(clientKey, { count: nextCount, blockedUntil: 0 });
  return {
    blocked: false,
    remainingAttempts: MAX_WRONG_ATTEMPTS - nextCount,
    retryAfterSeconds: 0,
  };
}

export function clearFailedAttempts(clientKey) {
  store.delete(clientKey);
}
