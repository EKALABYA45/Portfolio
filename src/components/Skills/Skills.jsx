'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, Terminal, Layout, Server, Database, Cloud } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import styles from './Skills.module.scss';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_META = {
  Programming: { icon: Terminal, accent: 'teal', x: 18, y: 26 },
  Frontend: { icon: Layout, accent: 'purple', x: 50, y: 18 },
  Backend: { icon: Server, accent: 'teal', x: 82, y: 28 },
  Database: { icon: Database, accent: 'purple', x: 32, y: 74 },
  'Cloud & Tools': { icon: Cloud, accent: 'teal', x: 70, y: 76 },
};

const WEB_LINKS = [
  ['Programming', 'Frontend'],
  ['Programming', 'Backend'],
  ['Frontend', 'Backend'],
  ['Backend', 'Database'],
  ['Backend', 'Cloud & Tools'],
  ['Frontend', 'Cloud & Tools'],
  ['Database', 'Cloud & Tools'],
  ['Programming', 'Database'],
];

export default function Skills() {
  const sectionRef = useRef(null);
  const cardsRef = useRef(null);
  const webBoxRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState('All');
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);

  // Per-node spring displacement for draggable web wobble
  const [nodePositions, setNodePositions] = useState(() => {
    const initial = {};
    for (const [k, v] of Object.entries(CATEGORY_META)) {
      initial[k] = { x: v.x, y: v.y };
    }
    return initial;
  });

  const springRef = useRef({
    pos: Object.fromEntries(
      Object.entries(CATEGORY_META).map(([k, v]) => [k, { x: v.x, y: v.y }])
    ),
    vel: Object.fromEntries(
      Object.entries(CATEGORY_META).map(([k]) => [k, { x: 0, y: 0 }])
    ),
    dragging: null,
  });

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

  // Spring-wobble physics loop for draggable skills web (desktop only)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      let changed = false;
      const nextSnapshot = {};
      const state = springRef.current;

      for (const [cat, rest] of Object.entries(CATEGORY_META)) {
        const p = state.pos[cat];
        const v = state.vel[cat];

        if (state.dragging !== cat) {
          const dx = rest.x - p.x;
          const dy = rest.y - p.y;
          if (Math.abs(dx) > 0.04 || Math.abs(dy) > 0.04 || Math.abs(v.x) > 0.04 || Math.abs(v.y) > 0.04) {
            v.x += dx * 68 * dt;
            v.y += dy * 68 * dt;
            const damp = Math.exp(-5.4 * dt);
            v.x *= damp;
            v.y *= damp;
            p.x += v.x * dt;
            p.y += v.y * dt;
            changed = true;
          } else {
            p.x = rest.x;
            p.y = rest.y;
            v.x = 0;
            v.y = 0;
          }
        }
        nextSnapshot[cat] = { x: p.x, y: p.y };
      }

      if (changed || state.dragging) {
        setNodePositions(nextSnapshot);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const startNodeDrag = (category, e) => {
    if (window.innerWidth < 768) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    springRef.current.dragging = category;
    setDraggingNode(category);
  };

  useEffect(() => {
    if (!draggingNode) return;

    const handleMove = (e) => {
      const box = webBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const px = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
      springRef.current.pos[draggingNode] = { x: px, y: py };
      springRef.current.vel[draggingNode] = { x: 0, y: 0 };
      setNodePositions({ ...springRef.current.pos });
    };

    const handleUp = () => {
      springRef.current.dragging = null;
      setDraggingNode(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [draggingNode]);

  const categories = useMemo(
    () => ['All', ...portfolioData.skills.map((s) => s.category)],
    []
  );

  const visibleGroups = useMemo(() => {
    if (activeCategory === 'All') return portfolioData.skills;
    return portfolioData.skills.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const highlightedCategory =
    hoveredSkill?.category || (activeCategory !== 'All' ? activeCategory : null);

  return (
    <section id="skills" ref={sectionRef} className={styles.skills}>
      <SectionAtmosphere variant="right" />

      <div className={`container ${styles.innerContainer}`}>
        <SectionHeader
          eyebrow="02 / Technical Skills"
          title="Full-stack craft across languages, APIs, databases, and AWS cloud."
          subtitle="Drag nodes on the interactive web map to feel connected layers, or filter below by domain."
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
          {/* Draggable Skills Web (hidden on mobile; mobile sees plain structured list) */}
          <div className={styles.visualizerCard} aria-label="Draggable architecture web">
            <div className={styles.visualizerHeader}>
              <span className={styles.visTag}>Draggable Skills Web</span>
              <span className={styles.visStatus}>
                {draggingNode
                  ? `Pulling ${draggingNode}...`
                  : hoveredSkill
                  ? `${hoveredSkill.skill} · ${hoveredSkill.category}`
                  : 'Drag or click any web node'}
              </span>
            </div>

            <div ref={webBoxRef} className={styles.constellation}>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={styles.constellationSvg}
                aria-hidden="true"
              >
                {/* Radial anchor threads to center (50, 50) */}
                {Object.entries(nodePositions).map(([cat, pos]) => (
                  <line
                    key={`hub-${cat}`}
                    x1={50}
                    y1={50}
                    x2={pos.x}
                    y2={pos.y}
                    className={styles.hubLine}
                  />
                ))}

                {/* Connected silk strands between domains */}
                {WEB_LINKS.map(([from, to]) => {
                  const a = nodePositions[from] || CATEGORY_META[from];
                  const b = nodePositions[to] || CATEGORY_META[to];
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
                const pos = nodePositions[group.category] || meta;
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
                    } ${draggingNode === group.category ? styles.visNodeDragging : ''}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    data-accent={meta.accent}
                    onPointerDown={(e) => startNodeDrag(group.category, e)}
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

          {/* Categorized Skill Cards (Plain clean list on mobile + desktop) */}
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
