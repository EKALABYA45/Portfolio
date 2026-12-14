'use client';

import { useEffect } from 'react';
import { X, Calendar } from 'lucide-react';
import styles from './PostPreviewModal.module.scss';

export default function PostPreviewModal({ post, onClose }) {
  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const paragraphs = String(post.body || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-preview-title"
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <span className={styles.badge}>
            {post.published ? 'Published Preview' : 'Draft Preview'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.meta}>
            <Calendar size={14} aria-hidden="true" />
            <span>
              {post.createdAt
                ? new Date(post.createdAt).toLocaleDateString()
                : new Date().toLocaleDateString()}
            </span>
            {post.slug && <span className={styles.slug}>/{post.slug}</span>}
          </div>

          <h2 id="post-preview-title" className={styles.title}>
            {post.title || 'Untitled Post'}
          </h2>

          {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}

          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <ul className={styles.tags}>
              {post.tags.map((tag) => (
                <li key={tag}>#{tag}</li>
              ))}
            </ul>
          )}

          {Array.isArray(post.media) && post.media.length > 0 && (
            <div className={styles.mediaStack}>
              {post.media.map((item, idx) => (
                <figure key={`${item.url || idx}-${idx}`} className={styles.mediaFigure}>
                  {item.type === 'video' ? (
                    <video controls muted className={styles.mediaEl}>
                      <source src={item.url} />
                    </video>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.alt || item.caption || post.title}
                      className={styles.mediaEl}
                    />
                  )}
                  {item.caption && (
                    <figcaption className={styles.caption}>{item.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          <div className={styles.body}>
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p className={styles.emptyBody}>No body text yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
