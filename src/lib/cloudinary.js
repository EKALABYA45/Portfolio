import { v2 as cloudinary } from 'cloudinary';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100MB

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

export function validateUploadRequest({ mimeType, fileSize }) {
  const isImage = ALLOWED_IMAGE_TYPES.includes(mimeType);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(mimeType);

  if (!isImage && !isVideo) {
    return {
      valid: false,
      error: 'Only JPG, PNG, WEBP images and MP4, WEBM videos are allowed.',
    };
  }

  if (typeof fileSize !== 'number' || !Number.isFinite(fileSize) || fileSize <= 0) {
    return { valid: false, error: 'Invalid file size.' };
  }

  if (isImage && fileSize > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'Images must be 10MB or smaller.' };
  }

  if (isVideo && fileSize > MAX_VIDEO_BYTES) {
    return { valid: false, error: 'Videos must be 100MB or smaller.' };
  }

  return {
    valid: true,
    resourceType: isVideo ? 'video' : 'image',
    mediaType: isVideo ? 'video' : 'photo',
  };
}

export function createSignedUploadParams({ folder = 'portfolio/posts', resourceType = 'image' }) {
  const client = configureCloudinary();
  const cfg = client.config();
  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign = {
    folder,
    timestamp,
  };

  const signature = client.utils.api_sign_request(paramsToSign, cfg.api_secret);

  return {
    signature,
    timestamp,
    folder,
    resourceType,
    apiKey: cfg.api_key,
    cloudName: cfg.cloud_name,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cfg.cloud_name}/${resourceType}/upload`,
  };
}

export async function deleteCloudinaryAsset(publicId, mediaType = 'photo') {
  if (!publicId || typeof publicId !== 'string') return;
  try {
    const client = configureCloudinary();
    const resourceType = mediaType === 'video' ? 'video' : 'image';
    await client.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.error('[cloudinary] Failed deleting asset:', publicId, err?.message);
  }
}
