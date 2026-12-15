'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowUpRight, Newspaper } from 'lucide-react';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import PostCard from './PostCard';
import styles from './LatestPosts.module.scss';

export default function LatestPosts({ posts = [], error = null }) {
  const trackRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const postList = Array.isArray(posts)
    ? posts.filter((p) => p.published !== false)
    : [];

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 8);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons, postList.length]);

  const scrollByStep = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.min(400, track.clientWidth * 0.8);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByStep(-1);
    }
  };

  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('a, button')) return;
    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active) return;
    const track = trackRef.current;
    if (!track) return;

    const delta = e.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragStateRef.current.moved = true;
    }
    track.scrollLeft = dragStateRef.current.scrollLeft - delta;
  };

  const stopDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  const handleClickCapture = (e) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.moved = false;
    }
  };

  return (
    <section id="posts" className={styles.section}>
      <SectionAtmosphere variant="right" />
      <div className={`container ${styles.innerContainer}`}>
        <div className={styles.topRow}>
          <SectionHeader
            eyebrow="03B / Latest Posts"
            title="Engineering notes, build logs, and media updates."
            subtitle="Explore visual snapshots and walkthroughs from recent hackathons and cloud builds."
          />

          <div className={styles.controls} aria-label="Posts carousel controls">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canPrev}
              className={styles.arrowBtn}
              aria-label="Scroll posts left"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canNext}
              className={styles.arrowBtn}
              aria-label="Scroll posts right"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className={`${styles.track} ${isDragging ? styles.trackDragging : ''}`}
          role="region"
          tabIndex={0}
          aria-label="Latest posts horizontal strip"
          onScroll={updateScrollButtons}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          onPointerCancel={stopDrag}
          onClickCapture={handleClickCapture}
        >
          {postList.length === 0 ? (
            <div className={styles.trackItem}>
              <div className={styles.emptyCard}>
                <span className={styles.viewMoreIcon} aria-hidden="true">
                  <Newspaper size={22} />
                </span>
                <h3 className={styles.viewMoreTitle}>
                  {error ? 'Posts Temporarily Unavailable' : 'No Published Posts Yet'}
                </h3>
                <p className={styles.viewMoreDesc}>
                  {error ||
                    'Published posts from your dashboard will appear here automatically.'}
                </p>
              </div>
            </div>
          ) : (
            postList.map((post) => (
              <div key={post.id || post.slug} className={styles.trackItem}>
                <PostCard post={post} />
              </div>
            ))
          )}

          <div className={styles.trackItem}>
            <Link href="/posts" className={styles.viewMoreCard}>
              <span className={styles.viewMoreIcon} aria-hidden="true">
                <Newspaper size={22} />
              </span>
              <span className={styles.viewMoreEyebrow}>All Updates</span>
              <h3 className={styles.viewMoreTitle}>View More Posts</h3>
              <p className={styles.viewMoreDesc}>
                Filter all photo and video posts by topic tag.
              </p>
              <span className={styles.viewMoreCta}>
                <span>Browse /posts</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
