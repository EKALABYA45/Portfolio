'use client';

import Link from 'next/link';
import {
  Play,
  Image as ImageIcon,
  FileText,
  ArrowUpRight,
  Calendar,
  Pin,
} from 'lucide-react';
import styles from './PostCard.module.scss';

export default function PostCard({ post }) {
  const mediaList = Array.isArray(post.media) ? post.media : [];
  const coverIdx =
    typeof post.coverIndex === 'number' &&
    post.coverIndex >= 0 &&
    post.coverIndex < mediaList.length
      ? post.coverIndex
      : 0;
  const cover = mediaList[coverIdx] || mediaList[0] || null;
  const isVideo = cover?.type === 'video';
  const previewSrc = post.thumbnailUrl || cover?.thumbUrl || cover?.url || '';
  const mediaLabel = post.mediaSummaryType || (isVideo ? 'Video' : cover ? 'Photo' : 'Text');

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <Link href={`/posts/${post.slug}`} className={styles.card}>
      <div className={styles.mediaWrap}>
        {previewSrc ? (
          isVideo && !cover?.poster ? (
            <video
              src={previewSrc}
              muted
              preload="metadata"
              playsInline
              className={styles.mediaImg}
            />
          ) : (
            <img
              src={cover?.poster || previewSrc}
              alt={cover?.alt || cover?.caption || post.title}
              className={styles.mediaImg}
              loading="lazy"
              draggable={false}
            />
          )
        ) : (
          <div className={styles.gradientPreview}>
            <span>{post.title}</span>
          </div>
        )}

        {post.pinned && (
          <span className={styles.pinBadge}>
            <Pin size={11} aria-hidden="true" />
            <span>Pinned</span>
          </span>
        )}

        <span className={styles.mediaBadge}>
          {mediaLabel === 'Video' || mediaLabel === 'Mixed' ? (
            <Play size={12} aria-hidden="true" />
          ) : mediaLabel === 'Photo' ? (
            <ImageIcon size={12} aria-hidden="true" />
          ) : (
            <FileText size={12} aria-hidden="true" />
          )}
          <span>{mediaLabel}</span>
        </span>
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          {formattedDate && (
            <span className={styles.date}>
              <Calendar size={12} aria-hidden="true" />
              <span>{formattedDate}</span>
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
