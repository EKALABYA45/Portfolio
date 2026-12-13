'use client';

import Link from 'next/link';
import { Play, Image as ImageIcon, ArrowUpRight, Calendar } from 'lucide-react';
import styles from './PostCard.module.scss';

export default function PostCard({ post }) {
  const firstMedia = Array.isArray(post.media) && post.media[0];
  const isVideo = firstMedia?.type === 'video';
  const previewSrc = isVideo ? firstMedia?.poster || firstMedia?.url : firstMedia?.url;

  return (
    <Link href={`/posts/${post.slug}`} className={styles.card}>
      <div className={styles.mediaWrap}>
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={firstMedia?.caption || post.title}
            className={styles.mediaImg}
            loading="lazy"
            draggable={false}
          />
        ) : (
          <div className={styles.gradientPreview}>
            <span>{post.title}</span>
          </div>
        )}

        <span className={styles.mediaBadge}>
          {isVideo ? <Play size={12} aria-hidden="true" /> : <ImageIcon size={12} aria-hidden="true" />}
          <span>{isVideo ? 'Video' : 'Photo'}</span>
        </span>
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          {post.createdAt && (
            <span className={styles.date}>
              <Calendar size={12} aria-hidden="true" />
              <span>{post.createdAt}</span>
            </span>
          )}
        </div>

        <h3 className={styles.title}>{post.title}</h3>
        <p className={styles.excerpt}>{post.excerpt}</p>

        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <ul className={styles.tagList} aria-label="Post tags">
            {post.tags.map((tag) => (
              <li key={tag} className={styles.tagChip}>
                #{tag}
              </li>
            ))}
          </ul>
        )}

        <span className={styles.readMore}>
          <span>Read Post</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
