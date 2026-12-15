'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowUpRight, FolderGit2 } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import ProjectCard from './ProjectCard';
import styles from './Projects.module.scss';

export default function Projects({ projects, totalCount: totalCountProp }) {
  const trackRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const featuredList = projects || portfolioData.featuredProjects;
  const totalCount =
    typeof totalCountProp === 'number'
      ? totalCountProp
      : portfolioData.featuredProjects.length + portfolioData.moreProjects.length;

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollPrev(track.scrollLeft > 8);
    setCanScrollNext(
      track.scrollLeft + track.clientWidth < track.scrollWidth - 8
    );
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollByStep = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.min(420, track.clientWidth * 0.82);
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
    <section id="projects" className={styles.projects}>
      <SectionAtmosphere variant="left" />
      <div className={`container ${styles.innerContainer}`}>
        <div className={styles.topRow}>
          <SectionHeader
            eyebrow="03 / Selected Work"
            title="Featured applications engineered for real workflows."
            subtitle="Drag, swipe, or use the arrow controls to explore featured builds."
          />

          <div className={styles.controls} aria-label="Carousel controls">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canScrollPrev}
              className={styles.arrowBtn}
              aria-label="Scroll projects left"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canScrollNext}
              className={styles.arrowBtn}
              aria-label="Scroll projects right"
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
          aria-label="Featured projects horizontal list — use left and right arrow keys to scroll"
          onScroll={updateScrollButtons}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          onPointerCancel={stopDrag}
          onClickCapture={handleClickCapture}
        >
          {featuredList.map((project, idx) => (
            <div key={project.id || project.slug} className={styles.trackItem}>
              <ProjectCard
                project={project}
                indexLabel={`0${idx + 1} / Featured`}
              />
            </div>
          ))}

          {/* View More Card linking to /work */}
          <div className={styles.trackItem}>
            <Link href="/work" className={styles.viewMoreCard}>
              <span className={styles.viewMoreIcon} aria-hidden="true">
                <FolderGit2 size={24} />
              </span>
              <span className={styles.viewMoreEyebrow}>Full Archive</span>
              <h3 className={styles.viewMoreTitle}>View More Projects</h3>
              <p className={styles.viewMoreDesc}>
                Browse all {totalCount} web apps, department systems, and frontend builds.
              </p>
              <span className={styles.viewMoreCta}>
                <span>Explore /work</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
