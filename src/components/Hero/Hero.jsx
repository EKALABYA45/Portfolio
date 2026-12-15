'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Mail, Github, Linkedin, RotateCcw } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { scrollToTarget } from '@/lib/smoothScroll';
import styles from './Hero.module.scss';

gsap.registerPlugin(ScrollTrigger);

const SESSION_INTRO_KEY = 'ek_web_intro_done';

const HeroCanvas = dynamic(() => import('./HeroCanvas'), {
  ssr: false,
});

export default function Hero({ hasHeroPhoto = false, settings = null }) {
  const heroTitle = settings?.heroTitle || portfolioData.personal.title;
  const heroIntro = settings?.heroIntro || portfolioData.personal.heroIntro;
  const githubUrl = settings?.github || portfolioData.personal.github;
  const linkedinUrl = settings?.linkedin || portfolioData.personal.linkedin;

  const [stage, setStage] = useState('intro'); // 'intro' | 'shattering' | 'tunnel'
  const [centerHovered, setCenterHovered] = useState(false);
  const [touchHintReady, setTouchHintReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const heroRef = useRef(null);
  const fogRef = useRef(null);
  const bigTextScrollRef = useRef(null);
  const bigTextRef = useRef(null);
  const photoLayerRef = useRef(null);
  const photoBackGlowRef = useRef(null);
  const photoAnchorRef = useRef(null);
  const photoFrontWebRef = useRef(null);
  const copyRef = useRef(null);
  const buttonsRef = useRef(null);
  const introBackdropRef = useRef(null);
  const shatterRef = useRef(null);
  const spiderPullTriggerRef = useRef(null);
  const sequenceTlRef = useRef(null);

  const animStateRef = useRef({
    mouse: { x: 0, y: 0 },
    scroll: 0,
    introOpacity: 1,
    tunnelOpacity: 0,
    spiderDrop: 0,
  });

  const openTunnelImmediate = useCallback(() => {
    sequenceTlRef.current?.kill();
    animStateRef.current.introOpacity = 0;
    animStateRef.current.tunnelOpacity = 1;
    animStateRef.current.spiderDrop = 1;

    if (introBackdropRef.current) gsap.set(introBackdropRef.current, { opacity: 0 });
    if (fogRef.current) gsap.set(fogRef.current, { opacity: 1 });
    if (bigTextRef.current) gsap.set(bigTextRef.current, { opacity: 1, scale: 1, y: 0 });
    if (photoLayerRef.current) gsap.set(photoLayerRef.current, { opacity: 1, y: 0 });
    if (copyRef.current?.children) gsap.set(copyRef.current.children, { opacity: 1, y: 0 });
    if (buttonsRef.current) gsap.set(buttonsRef.current, { opacity: 1, y: 0 });

    setStage('tunnel');
    try {
      window.sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    } catch {
      // Ignore storage error
    }
  }, []);

  const breakIntroWeb = useCallback(
    (clientX, clientY) => {
      if (stage !== 'intro') return;
      sequenceTlRef.current?.kill();
      setStage('shattering');
      setCenterHovered(false);

      try {
        window.sessionStorage.setItem(SESSION_INTRO_KEY, '1');
      } catch {
        // Ignore storage error
      }

      const cx = typeof clientX === 'number' ? clientX : window.innerWidth * 0.5;
      const cy = typeof clientY === 'number' ? clientY : window.innerHeight * 0.5;
      shatterRef.current?.shatterAt?.(cx, cy);

      animStateRef.current.introOpacity = 1;
      animStateRef.current.tunnelOpacity = 0;
      animStateRef.current.spiderDrop = 0;

      if (photoLayerRef.current) gsap.set(photoLayerRef.current, { opacity: 0, y: 42 });
      if (bigTextRef.current) gsap.set(bigTextRef.current, { opacity: 0, scale: 0.95, y: 18 });
      if (copyRef.current?.children) gsap.set(copyRef.current.children, { opacity: 0, y: 20 });
      if (buttonsRef.current) gsap.set(buttonsRef.current, { opacity: 0, y: 16 });

      const tl = gsap.timeline();
      sequenceTlRef.current = tl;

      tl.to(animStateRef.current, {
        introOpacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      })
        .to(
          introBackdropRef.current,
          { opacity: 0, duration: 0.45, ease: 'power2.out' },
          0.08
        )
        .call(() => setStage('tunnel'), null, 0.36)
        .to(
          animStateRef.current,
          { tunnelOpacity: 1, duration: 0.85, ease: 'power2.out' },
          0.32
        )
        .to(
          bigTextRef.current,
          { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          0.38
        )
        .to(
          photoLayerRef.current,
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
          0.46
        )
        .to(
          animStateRef.current,
          { spiderDrop: 1, duration: 1.05, ease: 'power2.out' },
          0.65
        )
        .to(
          copyRef.current?.children || [],
          { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out' },
          0.55
        )
        .to(
          buttonsRef.current,
          { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
          0.8
        );
    },
    [stage]
  );

  const handleWebGLFail = useCallback(() => {
    setWebglUnavailable(true);
    openTunnelImmediate();
  }, [openTunnelImmediate]);

  const handleReplay = () => {
    if (reducedMotion || webglUnavailable) return;
    sequenceTlRef.current?.kill();
    window.scrollTo({ top: 0, behavior: 'instant' });

    animStateRef.current.introOpacity = 1;
    animStateRef.current.tunnelOpacity = 0;
    animStateRef.current.spiderDrop = 0;
    shatterRef.current?.resetIntro?.();

    if (introBackdropRef.current) gsap.set(introBackdropRef.current, { opacity: 1 });
    if (photoLayerRef.current) gsap.set(photoLayerRef.current, { opacity: 0 });
    if (copyRef.current?.children) gsap.set(copyRef.current.children, { opacity: 0 });
    if (buttonsRef.current) gsap.set(buttonsRef.current, { opacity: 0 });

    setCenterHovered(false);
    setTouchHintReady(false);
    setStage('intro');
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);

    let visited = false;
    try {
      visited = window.sessionStorage.getItem(SESSION_INTRO_KEY) === '1';
    } catch {
      visited = false;
    }

    const hasHash = Boolean(window.location.hash && window.location.hash !== '#hero');
    if (prefersReduced || visited || hasHash) {
      openTunnelImmediate();
    } else {
      if (photoLayerRef.current) gsap.set(photoLayerRef.current, { opacity: 0 });
      if (copyRef.current?.children) gsap.set(copyRef.current.children, { opacity: 0 });
      if (buttonsRef.current) gsap.set(buttonsRef.current, { opacity: 0 });
    }
  }, [openTunnelImmediate]);

  // Show tiny "click to enter" prompt after 2s on touch devices
  useEffect(() => {
    if (stage !== 'intro') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (!isCoarse) return;
    const timer = window.setTimeout(() => setTouchHintReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, [stage]);

  // Keyboard Enter / Escape on Web Intro
  useEffect(() => {
    if (stage !== 'intro') return;
    const onKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        breakIntroWeb(window.innerWidth * 0.5, window.innerHeight * 0.5);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        openTunnelImmediate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, breakIntroWeb, openTunnelImmediate]);

  // ScrollTrigger tunnel flight + 3-depth photo mouse parallax
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isDesktop = () => window.innerWidth >= 1024;

    const ctx = gsap.context(() => {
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
              x: -p * 200,
              opacity: Math.max(0.1, 1 - p * 0.95),
            });
          }

          if (photoLayerRef.current && stage === 'tunnel') {
            gsap.set(photoLayerRef.current, {
              y: p * 56,
              scale: 1 - p * 0.04,
            });
          }
        },
      });
      ScrollTrigger.refresh();
    }, heroRef);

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

      // 3 Photo Depth Layers move by distinct parallax amounts
      if (photoBackGlowRef.current) {
        gsap.to(photoBackGlowRef.current, {
          x: nx * 9,
          y: -ny * 6,
          duration: 0.85,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (photoAnchorRef.current) {
        gsap.to(photoAnchorRef.current, {
          x: nx * 18,
          y: -ny * 12,
          duration: 0.75,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (photoFrontWebRef.current) {
        gsap.to(photoFrontWebRef.current, {
          x: nx * 29,
          y: -ny * 17,
          duration: 0.65,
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
  }, [stage]);

  useEffect(() => {
    return () => {
      sequenceTlRef.current?.kill();
    };
  }, []);

  const handleActionScroll = (e, target) => {
    e.preventDefault();
    scrollToTarget(target);
  };

  const showCenterHint = centerHovered || touchHintReady;

  return (
    <section
      id="hero"
      ref={heroRef}
      className={styles.hero}
      aria-label="Introduction"
    >
      {/* Layer 1: Atmospheric fog glow */}
      <div ref={fogRef} className={styles.fogLayer} aria-hidden="true">
        <div className={styles.fogPurple} />
        <div className={styles.fogTeal} />
        <div className={styles.fogCrimson} />
      </div>

      {/* Stage 1 & 2 Backdrop */}
      {(stage === 'intro' || stage === 'shattering') && (
        <div ref={introBackdropRef} className={styles.introBackdrop} aria-hidden="true" />
      )}

      {/* Heavy 3D WebGL Scene: Web Intro -> Web Tunnel + Spider + Dust */}
      {!webglUnavailable && !reducedMotion && (
        <HeroCanvas
          heroRef={heroRef}
          stage={stage}
          onCenterHoverChange={setCenterHovered}
          shatterRef={shatterRef}
          spiderPullTriggerRef={spiderPullTriggerRef}
          animStateRef={animStateRef}
          onWebGLFail={handleWebGLFail}
        />
      )}

      {/* Web Intro Interactive Trigger Layer (no box, tiny center prompt on 80px hover / 2s touch) */}
      {stage === 'intro' && (
        <div
          className={styles.introInteractive}
          onClick={(e) => breakIntroWeb(e.clientX, e.clientY)}
          role="presentation"
        >
          <button
            type="button"
            className={`${styles.enterWhisper} ${showCenterHint ? styles.enterWhisperVisible : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              breakIntroWeb(
                e.clientX || window.innerWidth * 0.5,
                e.clientY || window.innerHeight * 0.5
              );
            }}
          >
            click to enter
          </button>

          <button
            type="button"
            className={styles.skipBtn}
            onClick={(e) => {
              e.stopPropagation();
              openTunnelImmediate();
            }}
          >
            Skip
          </button>
        </div>
      )}

      {/* Restored Giant Outlined "EKALABYA" Behind Photo & Hero Name */}
      <div className={styles.backdropTextWrap} aria-hidden="true">
        <div ref={bigTextScrollRef} className={styles.backdropTextScroll}>
          <span ref={bigTextRef} className={styles.backdropText}>
            {portfolioData.personal.firstName}
          </span>
        </div>
      </div>

      {/* 3-Layer Depth Portrait (Back Glow -> Sharp Cutout -> Subtle Front Web Wisps) */}
      <div ref={photoLayerRef} className={styles.photoLayer}>
        {/* Layer A: Back ambient rim glow */}
        <div ref={photoBackGlowRef} className={styles.photoBackGlow} aria-hidden="true" />

        {/* Layer B: Middle crisp cutout photo */}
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
            </div>
          )}
        </div>

        {/* Layer C: Translucent web fragments strictly around lower margins (never over face) */}
        <div ref={photoFrontWebRef} className={styles.photoFrontFragments} aria-hidden="true">
          <svg viewBox="0 0 420 460" fill="none" className={styles.fragmentSvg}>
            <path
              d="M16 408 Q82 362 128 424 M28 366 Q94 336 142 388 M6 446 Q68 416 112 456"
              stroke="rgba(45, 212, 191, 0.32)"
              strokeWidth="1.15"
            />
            <path
              d="M402 350 Q346 312 316 392 M412 396 Q356 364 332 436 M378 308 Q340 344 374 410"
              stroke="rgba(139, 92, 246, 0.34)"
              strokeWidth="1.1"
            />
          </svg>
        </div>
      </div>

      {/* Foreground Hero UI */}
      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.heroContent}>
          <div ref={copyRef} className={styles.copyStack}>
            <h1 className={styles.name}>
              <span>Ekalabya</span>
              <span>Meher</span>
            </h1>

            <p className={styles.title}>{heroTitle}</p>

            <p className={styles.intro}>{heroIntro}</p>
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
                <span>Let&apos;s Talk</span>
              </a>

              {stage === 'tunnel' && !reducedMotion && !webglUnavailable && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className={styles.replayBtn}
                  aria-label="Replay 3D web intro"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Replay</span>
                </button>
              )}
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
        <span>Scroll</span>
      </a>

      {/* Smooth Long Bottom Gradient Dissolve + Web Thread Mesh Bridge into About */}
      <div className={styles.heroDissolve} aria-hidden="true">
        <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className={styles.bridgeMesh}>
          <path
            d="M0 40 Q320 110 720 68 T1440 96"
            stroke="rgba(45, 212, 191, 0.2)"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M0 95 Q480 28 960 120 T1440 55"
            stroke="rgba(139, 92, 246, 0.18)"
            strokeWidth="1"
            fill="none"
          />
          <line x1="180" y1="0" x2="210" y2="180" stroke="rgba(226, 232, 240, 0.1)" strokeWidth="0.9" />
          <line x1="1120" y1="0" x2="1080" y2="180" stroke="rgba(45, 212, 191, 0.16)" strokeWidth="0.9" />
          <line x1="1280" y1="20" x2="1320" y2="180" stroke="rgba(139, 92, 246, 0.14)" strokeWidth="0.9" />
        </svg>
      </div>
    </section>
  );
}
