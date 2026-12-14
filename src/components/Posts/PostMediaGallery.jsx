'use client';

import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import styles from './PostMediaGallery.module.scss';

export default function PostMediaGallery({ media = [], title = '' }) {
  const photos = media.filter((m) => m.type === 'photo' && (m.optimizedUrl || m.url));
  const videos = media.filter((m) => m.type === 'video' && (m.optimizedUrl || m.url));

  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setLightboxIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, photos.length]);

  if (photos.length === 0 && videos.length === 0) {
    return null;
  }

  const activePhoto =
    lightboxIndex !== null && photos[lightboxIndex] ? photos[lightboxIndex] : null;

  return (
    <div className={styles.wrap}>
      {photos.length > 0 && (
        <div
          className={`${styles.photoGrid} ${
            photos.length === 1 ? styles.singleGrid : ''
          }`}
        >
          {photos.map((photo, idx) => (
            <figure key={`${photo.url}-${idx}`} className={styles.photoCard}>
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={styles.photoTrigger}
                aria-label={`Open image ${idx + 1} in lightbox`}
              >
                <img
                  src={photo.thumbUrl || photo.optimizedUrl || photo.url}
                  alt={photo.alt || photo.caption || `${title} photo ${idx + 1}`}
                  loading="lazy"
                  className={styles.photoImg}
                />
                <span className={styles.expandHint} aria-hidden="true">
                  <Expand size={15} />
                </span>
              </button>
              {photo.caption && (
                <figcaption className={styles.caption}>{photo.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className={styles.videoStack}>
          {videos.map((video, idx) => (
            <figure key={`${video.url}-${idx}`} className={styles.videoCard}>
              <video
                controls
                preload="metadata"
                playsInline
                poster={video.poster || undefined}
                className={styles.videoEl}
              >
                <source src={video.optimizedUrl || video.url} />
              </video>
              {video.caption && (
                <figcaption className={styles.caption}>{video.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className={styles.lightboxBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className={styles.lbClose}
            aria-label="Close lightbox"
          >
            <X size={20} />
          </button>

          {photos.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length)
              }
              className={`${styles.lbNav} ${styles.lbPrev}`}
              aria-label="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <figure className={styles.lbFigure}>
            <img
              src={activePhoto.optimizedUrl || activePhoto.url}
              alt={activePhoto.alt || activePhoto.caption || title}
              className={styles.lbImg}
            />
            {(activePhoto.caption || photos.length > 1) && (
              <figcaption className={styles.lbCaption}>
                <span>{activePhoto.caption || activePhoto.alt || ''}</span>
                {photos.length > 1 && (
                  <span className={styles.lbCounter}>
                    {lightboxIndex + 1} / {photos.length}
                  </span>
                )}
              </figcaption>
            )}
          </figure>

          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIndex((prev) => (prev + 1) % photos.length)}
              className={`${styles.lbNav} ${styles.lbNext}`}
              aria-label="Next photo"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
