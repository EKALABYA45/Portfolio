'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Globe, Cpu, Cloud, Code2, User } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import styles from './About.module.scss';

gsap.registerPlugin(ScrollTrigger);

const INTEREST_ICONS = [Code2, Cloud, Cpu];

export default function About({ hasAboutPhoto = false, settings = null }) {
  const aboutSummary = settings?.aboutSummary || portfolioData.summary;
  const aboutJourney =
    settings?.aboutJourney ||
    'Starting with strong computer science foundations during my BCA at GIET University (9.22 CGPA), I progressed into serverless Python and AWS development during my Industry Exposure Program at Hebbale Academy, won the Agentic AI Hackathon 2025 with a multi-agent automation system, and am now pursuing my MCA at IGIT Sarang.';
  const sectionRef = useRef(null);
  const frameWrapRef = useRef(null);
  const tiltCardRef = useRef(null);
  const curtainRef = useRef(null);
  const photoInnerRef = useRef(null);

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
      // Curtain reveal on scroll for About photo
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
        { scale: 1.1 },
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

    const rotateY = (px - 0.5) * 14;
    const rotateX = (0.5 - py) * 14;

    card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    const card = tiltCardRef.current;
    if (!card) return;
    card.style.transform =
      'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '30%');
  };

  return (
    <section id="about" ref={sectionRef} className={styles.about}>
      <div className="container">
        <div className={styles.grid}>
          {/* Left: Narrative & Details */}
          <div className={styles.contentCol}>
            <SectionHeader
              eyebrow="01 / About Me"
              title="Engineering reliable applications from cloud backends to modern interfaces."
            />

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

            <div className={styles.metaRow}>
              <div className={styles.metaPill}>
                <MapPin size={15} className={styles.metaIcon} aria-hidden="true" />
                <span>{portfolioData.personal.location}</span>
              </div>
              <div className={styles.metaPill}>
                <Globe size={15} className={styles.metaIcon} aria-hidden="true" />
                <span>Languages: {portfolioData.personal.languages.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Right: Glass Frame Photo with Rotating Border, 3D Tilt & Floating Badges */}
          <div ref={frameWrapRef} className={styles.photoCol}>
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

                {/* Specular cursor light reflection */}
                <div className={styles.reflection} aria-hidden="true" />
                {/* Curtain reveal overlay */}
                <div ref={curtainRef} className={styles.curtain} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
