const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_SUBMISSIONS = 5;

const store =
  globalThis.__emEnquiryRateLimit ||
  (globalThis.__emEnquiryRateLimit = new Map());

export function getPublicClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local-visitor';
}

export function checkEnquiryRateLimit(ip) {
  const now = Date.now();
  const timestamps = (store.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);

  if (timestamps.length >= MAX_SUBMISSIONS) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    store.set(ip, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  store.set(ip, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
