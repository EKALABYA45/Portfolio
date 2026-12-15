'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Trophy, Award, ExternalLink, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import styles from './Achievements.module.scss';

gsap.registerPlugin(ScrollTrigger);

export default function Achievements() {
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const certsRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (spotlightRef.current) {
        gsap.fromTo(
          spotlightRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: spotlightRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      if (certsRef.current) {
        gsap.fromTo(
          certsRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: certsRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="achievements" ref={sectionRef} className={styles.section}>
      <SectionAtmosphere variant="right" />
      <div className={`container ${styles.innerContainer}`}>
        <SectionHeader
          eyebrow="05 / Achievements & Certifications"
          title="Recognized for multi-agent AI engineering and continuous learning."
        />

        {/* Hackathon Spotlight */}
        <div ref={spotlightRef} className={styles.spotlightStack}>
          {portfolioData.achievements.map((item) => (
            <article key={item.title} className={styles.spotlightCard}>
              <div className={styles.spotlightGlow} aria-hidden="true" />
              <div className={styles.spotlightBody}>
                <div className={styles.badgeRow}>
                  <span className={styles.trophyBadge}>
                    <Trophy size={16} aria-hidden="true" />
                    <span>First Place Winner</span>
                  </span>
                  <span className={styles.metaChip}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>{item.date}</span>
                  </span>
                  <span className={styles.metaChip}>
                    <MapPin size={13} aria-hidden="true" />
                    <span>{item.location}</span>
                  </span>
                </div>

                <h3 className={styles.spotlightTitle}>{item.title}</h3>
                <p className={styles.spotlightOrg}>{item.organization}</p>

                <ul className={styles.spotlightList}>
                  {item.highlights.map((hl) => (
                    <li key={hl}>
                      <CheckCircle2 size={16} className={styles.checkIcon} aria-hidden="true" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {item.certificateUrl && (
                <div className={styles.spotlightAction}>
                  <a
                    href={item.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.certBtn}
                  >
                    <span>View Certificate</span>
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Certifications */}
        <div className={styles.certsBlock}>
          <h3 className={styles.certsHeading}>Certifications</h3>
          <div ref={certsRef} className={styles.certsGrid}>
            {portfolioData.certifications.map((cert) => (
              <article key={cert.title} className={styles.certCard}>
                <span className={styles.certIcon} aria-hidden="true">
                  <Award size={19} />
                </span>
                <div>
                  <h4 className={styles.certTitle}>{cert.title}</h4>
                  <p className={styles.certIssuer}>{cert.issuer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
