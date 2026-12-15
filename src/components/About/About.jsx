'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Globe,
  Cpu,
  Cloud,
  Code2,
  User,
  GraduationCap,
  Clock,
  Sparkles,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import styles from './About.module.scss';

gsap.registerPlugin(ScrollTrigger);

const INTEREST_ICONS = [Code2, Cloud, Cpu];

export default function About({ hasAboutPhoto = false, settings = null }) {
  const aboutSummary = settings?.aboutSummary || portfolioData.summary;
  const aboutJourney =
    settings?.aboutJourney ||
    'Starting with strong computer science foundations during my BCA at GIET University (9.22 CGPA), I progressed into serverless Python and AWS development during my Industry Exposure Program at Hebbale Academy, won the Agentic AI Hackathon 2025 with a multi-agent automation system, and am now pursuing my MCA at IGIT Sarang.';
  const isAvailable =
    typeof settings?.availableForFreelance === 'boolean'
      ? settings.availableForFreelance
      : true;

  const [indiaTime, setIndiaTime] = useState('--:-- IST');

  const sectionRef = useRef(null);
  const frameWrapRef = useRef(null);
  const tiltCardRef = useRef(null);
  const curtainRef = useRef(null);
  const photoInnerRef = useRef(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date());
        setIndiaTime(`${formatted} IST`);
      } catch {
        setIndiaTime('IST (UTC+5:30)');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      if (curtainRef.current) {
        curtainRef.current.style.transform = 'scaleY(0)';
      }
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: frameWrapRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      tl.fromTo(
        curtainRef.current,
        { scaleY: 1 },
        { scaleY: 0, duration: 1.05, ease: 'power4.inOut', transformOrigin: 'top center' }
      ).fromTo(
        photoInnerRef.current,
        { scale: 1.08 },
        { scale: 1, duration: 1.1, ease: 'power3.out' },
        '<'
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e) => {
    const card = tiltCardRef.current;
    if (!card) return;
    if (window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 11;
    const rotateX = (0.5 - py) * 11;

    card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.012, 1.012, 1.012)`;
  };

  const handlePointerLeave = () => {
    const card = tiltCardRef.current;
    if (!card) return;
    card.style.transform =
      'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <section id="about" ref={sectionRef} className={styles.about}>
      <SectionAtmosphere variant="left" />

      <div className={`container ${styles.innerContainer}`}>
        <SectionHeader
          eyebrow="01 / About Me"
          title="Engineering reliable applications from cloud backends to modern interfaces."
        />

        {/* Bento About Grid */}
        <div className={styles.bentoGrid}>
          {/* Bento Box 1: Clean Photo Card (Zero white glare / overlay) */}
          <div ref={frameWrapRef} className={styles.bentoPhotoCard}>
            <div
              ref={tiltCardRef}
              className={styles.glassFrame}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              data-cursor="interactive"
            >
              <div className={styles.rotatingBorder} aria-hidden="true" />

              <div className={styles.frameViewport}>
                <div ref={photoInnerRef} className={styles.photoInner}>
                  {hasAboutPhoto ? (
                    <img
                      src={portfolioData.personal.photos.about}
                      alt={`${portfolioData.personal.name} — Developer Portrait`}
                      className={styles.aboutPhoto}
                      loading="lazy"
                    />
                  ) : (
                    <div className={styles.photoPlaceholder}>
                      <User size={64} strokeWidth={1.25} className={styles.placeholderIcon} aria-hidden="true" />
                      <p className={styles.placeholderTitle}>About Portrait</p>
                      <span className={styles.placeholderHint}>
                        Add photo at <code>public/images/about.jpg</code>
                      </span>
                    </div>
                  )}
                </div>

                {/* Curtain reveal overlay (exits cleanly once scrolled in) */}
                <div ref={curtainRef} className={styles.curtain} aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Bento Box 2: Intro & Story */}
          <article className={styles.bentoIntroCard}>
            <div className={styles.bentoTopMeta}>
              <span className={styles.bentoLabel}>Developer Narrative</span>
              <span
                className={`${styles.freelanceBadge} ${
                  isAvailable ? styles.badgeAvailable : styles.badgeBooked
                }`}
              >
                <span className={styles.badgeDot} aria-hidden="true" />
                {isAvailable ? 'Open to freelance' : 'Booked for now'}
              </span>
            </div>

            <p className={styles.lead}>{aboutSummary}</p>
            <p className={styles.journey}>{aboutJourney}</p>

            <div className={styles.interestGrid}>
              {portfolioData.aboutInterests.map((interest, idx) => {
                const Icon = INTEREST_ICONS[idx % INTEREST_ICONS.length];
                return (
                  <div key={interest} className={styles.interestItem}>
                    <span className={styles.interestIcon} aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <span>{interest}</span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Bento Box 3: Education Snapshot */}
          <article className={styles.bentoEduCard}>
            <div className={styles.bentoCardHead}>
              <span className={styles.bentoIcon} aria-hidden="true">
                <GraduationCap size={18} />
              </span>
              <span className={styles.bentoLabel}>Education</span>
            </div>

            <div className={styles.eduList}>
              <div className={styles.eduItem}>
                <span className={styles.eduDegree}>MCA (Pursuing)</span>
                <span className={styles.eduInst}>IGIT, Sarang</span>
              </div>
              <div className={styles.eduItem}>
                <span className={styles.eduDegree}>BCA — 9.22 CGPA</span>
                <span className={styles.eduInst}>GIET University (2023–2026)</span>
              </div>
            </div>
          </article>

          {/* Bento Box 4: Live India Time & Location */}
          <article className={styles.bentoTimeCard}>
            <div className={styles.bentoCardHead}>
              <span className={styles.bentoIconPurple} aria-hidden="true">
                <Clock size={18} />
              </span>
              <span className={styles.bentoLabel}>Live Local Time</span>
            </div>

            <p className={styles.clockValue} suppressHydrationWarning>
              {indiaTime}
            </p>
            <div className={styles.metaStack}>
              <span className={styles.metaLine}>
                <MapPin size={14} aria-hidden="true" />
                <span>{portfolioData.personal.location}</span>
              </span>
              <span className={styles.metaLine}>
                <Globe size={14} aria-hidden="true" />
                <span>{portfolioData.personal.languages.join(' · ')}</span>
              </span>
            </div>
          </article>

          {/* Bento Box 5: Core Highlight */}
          <article className={styles.bentoHighlightCard}>
            <div className={styles.bentoCardHead}>
              <span className={styles.bentoIcon} aria-hidden="true">
                <Sparkles size={18} />
              </span>
              <span className={styles.bentoLabel}>Focus Areas</span>
            </div>
            <p className={styles.highlightText}>
              Full-stack Next.js platforms, serverless AWS Lambda workflows, and multi-agent AI automation.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
