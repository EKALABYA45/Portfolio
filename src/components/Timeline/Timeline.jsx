'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, GraduationCap, Calendar } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import styles from './Timeline.module.scss';

gsap.registerPlugin(ScrollTrigger);

export default function Timeline() {
  const sectionRef = useRef(null);
  const progressRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: true,
            },
          }
        );
      }

      itemsRef.current.forEach((item) => {
        if (!item) return;
        gsap.fromTo(
          item,
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  let refIdx = 0;

  return (
    <section id="timeline" ref={sectionRef} className={styles.timelineSection}>
      <SectionAtmosphere variant="left" />
      <div className={`container ${styles.innerContainer}`}>
        <SectionHeader
          eyebrow="04 / Experience & Education"
          title="Practical cloud exposure backed by strong academic fundamentals."
        />

        <div className={styles.columns}>
          {/* Experience Column */}
          <div className={styles.column}>
            <div className={styles.colHeading}>
              <span className={styles.colIcon} data-accent="teal" aria-hidden="true">
                <Briefcase size={18} />
              </span>
              <h3>Experience</h3>
            </div>

            <div className={styles.trackWrap}>
              <div className={styles.trackBg} aria-hidden="true" />
              <div ref={progressRef} className={styles.trackProgress} aria-hidden="true">
                <span className={styles.silkTipBead} />
              </div>

              <div className={styles.entries}>
                {portfolioData.experience.map((exp) => {
                  const idx = refIdx++;
                  return (
                    <article
                      key={exp.role}
                      ref={(el) => {
                        itemsRef.current[idx] = el;
                      }}
                      className={styles.entryCard}
                    >
                      <span className={styles.nodeDot} aria-hidden="true" />
                      <div className={styles.entryTop}>
                        <span className={styles.period}>
                          <Calendar size={13} aria-hidden="true" />
                          <span>{exp.period}</span>
                        </span>
                        <span className={styles.company}>{exp.company}</span>
                      </div>
                      <h4 className={styles.entryTitle}>{exp.role}</h4>
                      <ul className={styles.highlights}>
                        {exp.highlights.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Education Column (Newest First) */}
          <div className={styles.column}>
            <div className={styles.colHeading}>
              <span className={styles.colIcon} data-accent="purple" aria-hidden="true">
                <GraduationCap size={18} />
              </span>
              <h3>Education</h3>
            </div>

            <div className={styles.trackWrap}>
              <div className={styles.trackBg} aria-hidden="true" />
              <div className={styles.entries}>
                {portfolioData.education.map((edu) => {
                  const idx = refIdx++;
                  return (
                    <article
                      key={edu.degree}
                      ref={(el) => {
                        itemsRef.current[idx] = el;
                      }}
                      className={styles.entryCard}
                      data-accent="purple"
                    >
                      <span className={styles.nodeDot} aria-hidden="true" />
                      <div className={styles.entryTop}>
                        <span className={styles.period}>
                          <Calendar size={13} aria-hidden="true" />
                          <span>{edu.period}</span>
                        </span>
                        <span className={styles.scoreBadge}>{edu.score}</span>
                      </div>
                      <h4 className={styles.entryTitle}>{edu.degree}</h4>
                      <p className={styles.institution}>{edu.institution}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
