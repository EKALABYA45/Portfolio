import { v2 as cloudinary } from 'cloudinary';

function getMissingCloudinaryVars() {
  if (process.env.CLOUDINARY_URL) {
    return [];
  }

  const missing = [];
  if (!process.env.CLOUDINARY_CLOUD_NAME && !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    missing.push('CLOUDINARY_CLOUD_NAME');
  }
  if (!process.env.CLOUDINARY_API_KEY) {
    missing.push('CLOUDINARY_API_KEY');
  }
  if (!process.env.CLOUDINARY_API_SECRET) {
    missing.push('CLOUDINARY_API_SECRET');
  }
  return missing;
}

export function configureCloudinary() {
  const missing = getMissingCloudinaryVars();
  if (missing.length > 0) {
    const err = new Error(`Missing environment variable(s): ${missing.join(', ')}`);
    err.missingVars = missing;
    throw err;
  }

  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
    return cloudinary;
  }

  cloudinary.config({
    cloud_name:
      process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

function sanitizeCloudinaryError(err) {
  const raw = err?.error?.message || err?.message || 'Cloudinary API ping failed.';
  const cleaned = String(raw).replace(/cloudinary:\/\/[^\s]+/gi, '[redacted-url]');

  if (/Invalid Signature|Unknown API key|Must supply api_key|401/i.test(cleaned)) {
    return 'Invalid Cloudinary credentials or API signature.';
  }
  if (/cloud_name/i.test(cleaned)) {
    return 'Invalid or unrecognized Cloudinary cloud name.';
  }
  if (/ENOTFOUND|EAI_AGAIN|ETIMEDOUT/i.test(cleaned)) {
    return 'Network error reaching Cloudinary API.';
  }
  return cleaned.length > 140 ? `${cleaned.slice(0, 140)}...` : cleaned;
}

export async function pingCloudinary() {
  const missing = getMissingCloudinaryVars();
  if (missing.length > 0) {
    return {
      ok: false,
      status: 'Failed',
      message: `Missing required environment variable(s): ${missing.join(', ')}`,
      missingVars: missing,
    };
  }

  const startedAt = Date.now();
  try {
    const client = configureCloudinary();
    const res = await client.api.ping();
    if (res?.status === 'ok') {
      return {
        ok: true,
        status: 'Connected',
        message: `API ping succeeded (${Date.now() - startedAt} ms)`,
        missingVars: [],
      };
    }
    return {
      ok: false,
      status: 'Failed',
      message: 'Unexpected response from Cloudinary ping.',
      missingVars: [],
    };
  } catch (err) {
    return {
      ok: false,
      status: 'Failed',
      message: sanitizeCloudinaryError(err),
      missingVars: err?.missingVars || [],
    };
  }
}
