export const CLIENT_ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const CLIENT_ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const CLIENT_MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
export const CLIENT_MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100MB

export function validateClientMediaFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  const isImage = CLIENT_ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = CLIENT_ALLOWED_VIDEO_TYPES.includes(file.type);

  if (!isImage && !isVideo) {
    return {
      valid: false,
      error: `${file.name}: Only JPG, PNG, WEBP images and MP4, WEBM videos are allowed.`,
    };
  }

  if (isImage && file.size > CLIENT_MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: `${file.name}: Image exceeds 10MB limit.`,
    };
  }

  if (isVideo && file.size > CLIENT_MAX_VIDEO_BYTES) {
    return {
      valid: false,
      error: `${file.name}: Video exceeds 100MB limit.`,
    };
  }

  return {
    valid: true,
    mediaType: isVideo ? 'video' : 'photo',
  };
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Requests a server-signed Cloudinary upload signature and uploads directly from browser via XHR
 * so per-file progress and cancellation work reliably.
 */
export function uploadFileWithSignature({
  file,
  folder = 'portfolio/posts',
  onProgress,
  registerCancel,
}) {
  let activeXhr = null;
  let cancelled = false;

  if (typeof registerCancel === 'function') {
    registerCancel(() => {
      cancelled = true;
      if (activeXhr) {
        activeXhr.abort();
      }
    });
  }

  return (async () => {
    const sigRes = await fetch('/api/admin/upload/signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
        folder,
      }),
    });

    const sigData = await sigRes.json().catch(() => ({}));
    if (!sigRes.ok) {
      throw new Error(sigData?.error || 'Unable to obtain upload signature.');
    }

    if (cancelled) {
      throw new Error('Upload cancelled.');
    }

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhr = xhr;

      xhr.open('POST', sigData.uploadUrl);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === 'function') {
          const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
          onProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const payload = JSON.parse(xhr.responseText);
            resolve({
              type: sigData.mediaType,
              url: payload.secure_url,
              publicId: payload.public_id,
              size: payload.bytes || file.size,
              poster: '',
              alt: '',
              caption: '',
            });
          } catch {
            reject(new Error('Invalid response from Cloudinary.'));
          }
        } else {
          let errMsg = `Upload failed (${xhr.status})`;
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed?.error?.message) errMsg = parsed.error.message;
          } catch {}
          reject(new Error(errMsg));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during upload.'));
      xhr.onabort = () => reject(new Error('Upload cancelled.'));

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', sigData.apiKey);
      formData.append('timestamp', String(sigData.timestamp));
      formData.append('signature', sigData.signature);
      formData.append('folder', sigData.folder);

      xhr.send(formData);
    });
  })();
}
