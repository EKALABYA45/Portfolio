'use client';

import { useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import PostCard from './PostCard';
import styles from './PostsDirectory.module.scss';

export default function PostsDirectory({ posts }) {
  const [selectedTag, setSelectedTag] = useState('All');

  const publishedPosts = useMemo(
    () => (posts || []).filter((p) => p.published !== false),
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
    if (selectedTag === 'All') return publishedPosts;
    return publishedPosts.filter((p) => (p.tags || []).includes(selectedTag));
  }, [publishedPosts, selectedTag]);

  return (
    <div>
      <div className={styles.filterBar} role="tablist" aria-label="Filter posts by tag">
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            role="tab"
            aria-selected={selectedTag === tag}
            onClick={() => setSelectedTag(tag)}
            className={`${styles.filterBtn} ${selectedTag === tag ? styles.filterActive : ''}`}
          >
            {tag === 'All' && <Tag size={13} aria-hidden="true" />}
            <span>{tag === 'All' ? 'All Posts' : `#${tag}`}</span>
          </button>
        ))}
      </div>

      {filteredPosts.length === 0 ? (
        <p className={styles.empty}>No posts match the selected tag.</p>
      ) : (
        <div className={styles.grid}>
          {filteredPosts.map((post) => (
            <PostCard key={post.id || post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
