'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Mail, Github, Linkedin } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { scrollToTarget } from '@/lib/smoothScroll';
import styles from './Hero.module.scss';

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = dynamic(() => import('./HeroCanvas'), {
  ssr: false,
});

export default function Hero({ hasHeroPhoto = false, settings = null }) {
  const heroTitle = settings?.heroTitle || portfolioData.personal.title;
  const heroIntro = settings?.heroIntro || portfolioData.personal.heroIntro;
  const githubUrl = settings?.github || portfolioData.personal.github;
  const linkedinUrl = settings?.linkedin || portfolioData.personal.linkedin;
  const heroRef = useRef(null);
  const fogRef = useRef(null);
  const bigTextScrollRef = useRef(null);
  const bigTextRef = useRef(null);
  const photoLayerRef = useRef(null);
  const photoAnchorRef = useRef(null);
  const copyRef = useRef(null);
  const buttonsRef = useRef(null);

  const animStateRef = useRef({
    mouse: { x: 0, y: 0 },
    scroll: 0,
    ringDraw: 0,
    waveOpacity: 0,
  });

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isDesktop = () => window.innerWidth >= 1024;

    if (prefersReducedMotion) {
      animStateRef.current.ringDraw = 1;
      animStateRef.current.waveOpacity = 1;
      return;
    }

    const ctx = gsap.context(() => {
      // Load sequence: background -> big text -> photo rises -> rings draw in -> buttons/copy
      const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      introTl
        .fromTo(
          fogRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.7 }
        )
        .to(
          animStateRef.current,
          { waveOpacity: 1, duration: 0.9, ease: 'power2.out' },
          '-=0.45'
        )
        .fromTo(
          bigTextRef.current,
          { opacity: 0, scale: 0.94, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.9 },
          '-=0.7'
        )
        .fromTo(
          photoLayerRef.current,
          { opacity: 0, y: 72 },
          { opacity: 1, y: 0, duration: 1.0, ease: 'power4.out' },
          '-=0.55'
        )
        .to(
          animStateRef.current,
          { ringDraw: 1, duration: 1.05, ease: 'power2.inOut' },
          '-=0.55'
        )
        .fromTo(
          copyRef.current?.children || [],
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.09 },
          '-=0.65'
        )
        .fromTo(
          buttonsRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6 },
          '-=0.35'
        );

      // ScrollTrigger: photo moves slowly, big text slides sideways, rings expand & fade
      ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          animStateRef.current.scroll = p;

          if (bigTextScrollRef.current) {
            gsap.set(bigTextScrollRef.current, {
              x: -p * 220,
              opacity: Math.max(0.12, 1 - p * 0.9),
            });
          }

          if (photoLayerRef.current) {
            gsap.set(photoLayerRef.current, {
              y: p * 64,
              scale: 1 - p * 0.04,
            });
          }
        },
      });
      ScrollTrigger.refresh();
    }, heroRef);

    // Desktop-only multi-layer mouse parallax
    const handleMouseMove = (e) => {
      if (!isDesktop()) return;
      const rect = heroEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      animStateRef.current.mouse.x = nx;
      animStateRef.current.mouse.y = ny;

      if (fogRef.current) {
        gsap.to(fogRef.current, {
          x: nx * 10,
          y: -ny * 8,
          duration: 0.9,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (bigTextRef.current) {
        gsap.to(bigTextRef.current, {
          xPercent: nx * 1.4,
          y: -ny * 10,
          duration: 0.85,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (photoAnchorRef.current) {
        gsap.to(photoAnchorRef.current, {
          x: nx * 20,
          y: -ny * 12,
          duration: 0.75,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const handleMouseLeave = () => {
      animStateRef.current.mouse.x = 0;
      animStateRef.current.mouse.y = 0;
    };

    heroEl.addEventListener('mousemove', handleMouseMove, { passive: true });
    heroEl.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      heroEl.removeEventListener('mousemove', handleMouseMove);
      heroEl.removeEventListener('mouseleave', handleMouseLeave);
      ctx.revert();
    };
  }, []);

  const handleActionScroll = (e, target) => {
    e.preventDefault();
    scrollToTarget(target);
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className={styles.hero}
      aria-label="Introduction"
    >
      {/* Layer 1: Dark background + soft purple & teal fog glow */}
      <div ref={fogRef} className={styles.fogLayer} aria-hidden="true">
        <div className={styles.fogPurple} />
        <div className={styles.fogTeal} />
      </div>

      {/* Layer 2: Huge outlined text "EKALABYA" behind the photo */}
      <div className={styles.backdropTextWrap} aria-hidden="true">
        <div ref={bigTextScrollRef} className={styles.backdropTextScroll}>
          <span ref={bigTextRef} className={styles.backdropText}>
            {portfolioData.personal.firstName}
          </span>
        </div>
      </div>

      {/* Layers 3, 4 (back & front), Orbit Tech Icons, and Layer 6 (particles) */}
      <HeroCanvas
        heroRef={heroRef}
        photoAnchorRef={photoAnchorRef}
        animStateRef={animStateRef}
      />

      {/* Layer 5: Cutout photo anchored bottom, right of center */}
      <div ref={photoLayerRef} className={styles.photoLayer}>
        <div ref={photoAnchorRef} className={styles.photoAnchor}>
          {hasHeroPhoto ? (
            <img
              src={portfolioData.personal.photos.hero}
              alt={`${portfolioData.personal.name} portrait`}
              className={styles.heroPhoto}
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className={styles.photoPlaceholder} role="img" aria-label="Hero portrait cutout placeholder">
              <svg
                viewBox="0 0 320 420"
                className={styles.silhouetteSvg}
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.65" />
                  </linearGradient>
                  <linearGradient id="bodyFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#1B1B26" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#0B0B0F" stopOpacity="0.98" />
                  </linearGradient>
                </defs>
                <path
                  d="M160 56C128 56 106 80 106 112C106 144 128 168 160 168C192 168 214 144 214 112C214 80 192 56 160 56ZM74 396C74 294 106 218 160 218C214 218 246 294 246 396H74Z"
                  fill="url(#bodyFill)"
                  stroke="url(#rimGrad)"
                  strokeWidth="2"
                />
              </svg>
              <span className={styles.placeholderHint}>
                Place transparent cutout at <code>public/images/hero.png</code>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Foreground Hero UI (Left-aligned on desktop, top-aligned on mobile) */}
      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.heroContent}>
          <div ref={copyRef} className={styles.copyStack}>
            <h1 className={styles.name}>
              {portfolioData.personal.name}
            </h1>

            <p className={styles.title}>
              {heroTitle}
            </p>

            <p className={styles.intro}>
              {heroIntro}
            </p>
          </div>

          <div ref={buttonsRef} className={styles.ctaGroup}>
            <div className={styles.buttonRow}>
              <a
                href="#projects"
                className={styles.primaryBtn}
                onClick={(e) => handleActionScroll(e, '#projects')}
              >
                <span>View My Work</span>
                <ArrowDownRight size={17} aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className={styles.secondaryBtn}
                onClick={(e) => handleActionScroll(e, '#contact')}
              >
                <Mail size={16} aria-hidden="true" />
                <span>Contact</span>
              </a>
            </div>

            <div className={styles.metaBar}>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="GitHub profile"
              >
                <Github size={16} aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <span className={styles.metaDivider} aria-hidden="true" />
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="LinkedIn profile"
              >
                <Linkedin size={16} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <span className={styles.metaDivider} aria-hidden="true" />
              <span className={styles.locationText}>
                {portfolioData.personal.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className={styles.scrollCue}
        onClick={(e) => handleActionScroll(e, '#about')}
        aria-label="Scroll to next section"
      >
        <span className={styles.scrollLine} aria-hidden="true" />
        <span className={styles.scrollLabel}>Scroll</span>
      </a>
    </section>
  );
}
