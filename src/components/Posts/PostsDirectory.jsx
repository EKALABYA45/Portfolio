'use client';

import { useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import PostCard from './PostCard';
import styles from './PostsDirectory.module.scss';

const PAGE_SIZE = 6;

export default function PostsDirectory({ posts = [] }) {
  const [selectedTag, setSelectedTag] = useState('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const publishedPosts = useMemo(
    () => (Array.isArray(posts) ? posts.filter((p) => p.published !== false) : []),
    [posts]
  );

  const allTags = useMemo(() => {
    const tagSet = new Set();
    publishedPosts.forEach((post) => {
      (post.tags || []).forEach((t) => tagSet.add(t));
    });
    return ['All', ...Array.from(tagSet)];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const list =
      selectedTag === 'All'
        ? publishedPosts
        : publishedPosts.filter((p) => (p.tags || []).includes(selectedTag));

    // Keep pinned posts first, then newest first
    return [...list].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [publishedPosts, selectedTag]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const remaining = Math.max(0, filteredPosts.length - visiblePosts.length);

  const handleTagClick = (tag) => {
    setSelectedTag(tag);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div>
      {allTags.length > 1 && (
        <div className={styles.filterBar} role="tablist" aria-label="Filter posts by tag">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              role="tab"
              aria-selected={selectedTag === tag}
              onClick={() => handleTagClick(tag)}
              className={`${styles.filterBtn} ${selectedTag === tag ? styles.filterActive : ''}`}
            >
              {tag === 'All' && <Tag size={13} aria-hidden="true" />}
              <span>{tag === 'All' ? 'All Posts' : `#${tag}`}</span>
            </button>
          ))}
        </div>
      )}

      {visiblePosts.length === 0 ? (
        <div className={styles.emptyBox}>
          <p className={styles.empty}>
            {selectedTag === 'All'
              ? 'No published posts yet. Publish a post from the admin dashboard to see it here.'
              : 'No posts match the selected tag.'}
          </p>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {visiblePosts.map((post) => (
              <PostCard key={post.id || post.slug} post={post} />
            ))}
          </div>

          {remaining > 0 && (
            <div className={styles.loadMoreWrap}>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className={styles.loadMoreBtn}
              >
                Load More ({remaining} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
