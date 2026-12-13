'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, Terminal, Layout, Server, Database, Cloud } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import styles from './Skills.module.scss';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_META = {
  Programming: { icon: Terminal, accent: 'teal', x: 18, y: 24 },
  Frontend: { icon: Layout, accent: 'purple', x: 50, y: 18 },
  Backend: { icon: Server, accent: 'teal', x: 82, y: 28 },
  Database: { icon: Database, accent: 'purple', x: 34, y: 74 },
  'Cloud & Tools': { icon: Cloud, accent: 'teal', x: 70, y: 76 },
};

const CONSTELLATION_LINKS = [
  ['Programming', 'Frontend'],
  ['Programming', 'Backend'],
  ['Frontend', 'Backend'],
  ['Backend', 'Database'],
  ['Backend', 'Cloud & Tools'],
  ['Frontend', 'Cloud & Tools'],
  ['Database', 'Cloud & Tools'],
];

export default function Skills() {
  const sectionRef = useRef(null);
  const cardsRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [hoveredSkill, setHoveredSkill] = useState(null);

  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const categories = useMemo(
    () => ['All', ...portfolioData.skills.map((s) => s.category)],
    []
  );

  const visibleGroups = useMemo(() => {
    if (activeCategory === 'All') return portfolioData.skills;
    return portfolioData.skills.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const highlightedCategory = hoveredSkill?.category || (activeCategory !== 'All' ? activeCategory : null);

  return (
    <section id="skills" ref={sectionRef} className={styles.skills}>
      <div className="container">
        <SectionHeader
          eyebrow="02 / Technical Skills"
          title="Full-stack craft across languages, APIs, databases, and AWS cloud."
          subtitle="Select a layer in the stack map or filter by domain to inspect how the technologies connect across my projects."
        />

        {/* Interactive Filter Bar */}
        <div className={styles.filterBar} role="tablist" aria-label="Skill categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`${styles.filterTab} ${activeCategory === cat ? styles.filterActive : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'All' && <Layers size={14} aria-hidden="true" />}
              <span>{cat}</span>
            </button>
          ))}
        </div>

        <div className={styles.layout}>
          {/* Interactive Stack Constellation Visualization */}
          <div className={styles.visualizerCard} aria-label="Interactive architecture stack visualization">
            <div className={styles.visualizerHeader}>
              <span className={styles.visTag}>Interactive Stack Map</span>
              <span className={styles.visStatus}>
                {hoveredSkill
                  ? `${hoveredSkill.skill} · ${hoveredSkill.category}`
                  : activeCategory === 'All'
                  ? 'Hover or select any layer'
                  : `${activeCategory} Layer`}
              </span>
            </div>

            <div className={styles.constellation}>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={styles.constellationSvg}
                aria-hidden="true"
              >
                {CONSTELLATION_LINKS.map(([from, to]) => {
                  const a = CATEGORY_META[from];
                  const b = CATEGORY_META[to];
                  const isConnected =
                    !highlightedCategory ||
                    highlightedCategory === from ||
                    highlightedCategory === to;
                  return (
                    <line
                      key={`${from}-${to}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      className={`${styles.linkLine} ${isConnected ? styles.linkActive : ''}`}
                    />
                  );
                })}
              </svg>

              {portfolioData.skills.map((group) => {
                const meta = CATEGORY_META[group.category];
                const Icon = meta.icon;
                const isSelected = activeCategory === group.category;
                const isDimmed =
                  highlightedCategory && highlightedCategory !== group.category;

                return (
                  <button
                    key={group.category}
                    type="button"
                    className={`${styles.visNode} ${isSelected ? styles.visNodeActive : ''} ${
                      isDimmed ? styles.visNodeDimmed : ''
                    }`}
                    style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
                    data-accent={meta.accent}
                    onClick={() =>
                      setActiveCategory((prev) =>
                        prev === group.category ? 'All' : group.category
                      )
                    }
                    onMouseEnter={() =>
                      setHoveredSkill({
                        skill: `${group.items.length} technologies`,
                        category: group.category,
                      })
                    }
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{group.category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorized Skill Cards (No percentage bars or ratings) */}
          <div ref={cardsRef} className={styles.cardsGrid}>
            {visibleGroups.map((group) => {
              const meta = CATEGORY_META[group.category];
              const Icon = meta.icon;
              return (
                <article
                  key={group.category}
                  className={styles.categoryCard}
                  data-accent={meta.accent}
                >
                  <div className={styles.cardHeader}>
                    <span className={styles.cardIcon} aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <h3 className={styles.cardTitle}>{group.category}</h3>
                  </div>

                  <ul className={styles.skillList}>
                    {group.items.map((skill) => (
                      <li key={skill}>
                        <button
                          type="button"
                          className={`${styles.skillChip} ${
                            hoveredSkill?.skill === skill ? styles.skillChipActive : ''
                          }`}
                          onMouseEnter={() =>
                            setHoveredSkill({ skill, category: group.category })
                          }
                          onMouseLeave={() => setHoveredSkill(null)}
                          onFocus={() =>
                            setHoveredSkill({ skill, category: group.category })
                          }
                          onBlur={() => setHoveredSkill(null)}
                        >
                          {skill}
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
