'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './PublicAtmosphere.module.scss';

function MiniSpiderSvg() {
  return (
    <svg viewBox="0 0 36 36" width="24" height="24" fill="none" aria-hidden="true">
      {/* Legs */}
      <g stroke="#2DD4BF" strokeWidth="1.35" strokeLinecap="round">
        <path d="M14 15 L8 9 L4 11" />
        <path d="M13 18 L6 16 L3 20" />
        <path d="M13 21 L7 23 L5 28" />
        <path d="M14 23 L10 28 L8 33" />
        <path d="M22 15 L28 9 L32 11" />
        <path d="M23 18 L30 16 L33 20" />
        <path d="M23 21 L29 23 L31 28" />
        <path d="M22 23 L26 28 L28 33" />
      </g>
      {/* Body */}
      <ellipse cx="18" cy="21" rx="4.2" ry="5.5" fill="#141422" stroke="#8B5CF6" strokeWidth="1.1" />
      <circle cx="18" cy="14" r="3" fill="#1b1c2e" stroke="#2DD4BF" strokeWidth="1" />
      {/* Tiny crimson dorsal crystal */}
      <polygon points="18,18 19.6,21 18,24 16.4,21" fill="#E11D48" />
      {/* Glowing eyes */}
      <circle cx="16.9" cy="12.5" r="0.85" fill="#2DD4BF" />
      <circle cx="19.1" cy="12.5" r="0.85" fill="#2DD4BF" />
    </svg>
  );
}

export default function PublicAtmosphere() {
  const [spiders, setSpiders] = useState([]);
  const [pops, setPops] = useState([]);
  const [caughtCount, setCaughtCount] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cursorRef = useRef({ x: 600, y: 400 });
  const nextIdRef = useRef(1);
  const spidersRef = useRef([]);
  spidersRef.current = spiders;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) return;

    const onScroll = () => {
      setScrollOffset((window.scrollY || 0) * 0.045);
    };
    const onPointerMove = (e) => {
      cursorRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Roaming spiders: spawn every 5.5-9.5s along screen side edges, max 2 desktop / 1 mobile
  useEffect(() => {
    if (reducedMotion) return;

    let spawnTimer = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const spawnSpider = () => {
      if (document.hidden) return;
      const isMobile = window.innerWidth < 1024;
      const maxSpiders = isMobile ? 1 : 2;
      if (spidersRef.current.length >= maxSpiders) return;

      const fromLeft = Math.random() > 0.5;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const startX = fromLeft ? -28 : w + 28;
      // Keep mostly near side margins or top/bottom bands away from central paragraphs
      const yBand = Math.random() > 0.5 ? h * (0.16 + Math.random() * 0.24) : h * (0.64 + Math.random() * 0.24);
      const id = nextIdRef.current++;

      const spider = {
        id,
        x: startX,
        y: yBand,
        vx: (fromLeft ? 1 : -1) * (36 + Math.random() * 26),
        vy: (Math.random() - 0.5) * 14,
        angle: fromLeft ? 90 : -90,
        fleeing: false,
        bornAt: performance.now(),
        lifeMs: 6500 + Math.random() * 2500,
      };

      setSpiders((prev) => [...prev, spider]);
    };

    const scheduleNext = () => {
      const delay = 5500 + Math.random() * 4000;
      spawnTimer = window.setTimeout(() => {
        spawnSpider();
        scheduleNext();
      }, delay);
    };

    // First quick spawn after 4s once visitor is scrolling/browsing
    const firstTimer = window.setTimeout(() => {
      spawnSpider();
      scheduleNext();
    }, 4500);

    const step = (now) => {
      rafId = window.requestAnimationFrame(step);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (spidersRef.current.length === 0) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cur = cursorRef.current;

      setSpiders((prev) =>
        prev
          .map((sp) => {
            const age = now - sp.bornAt;
            const nextX = sp.x + sp.vx * dt;
            const nextY = THREE_CLAMP(
              sp.y + sp.vy * dt + Math.sin(now * 0.008 + sp.id) * 0.35,
              76,
              h - 32
            );

            let angle = sp.angle;
            if (!sp.fleeing) {
              // Orient slightly toward cursor as it walks
              const dx = cur.x - nextX;
              const dy = cur.y - nextY;
              const targetDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
              angle = targetDeg;
            } else {
              angle = (Math.atan2(sp.vy, sp.vx) * 180) / Math.PI + 90;
            }

            if (age > sp.lifeMs && !sp.fleeing) {
              // Walk off toward nearest side edge
              const exitLeft = nextX < w * 0.5;
              return {
                ...sp,
                x: nextX,
                y: nextY,
                vx: exitLeft ? -115 : 115,
                fleeing: true,
                angle,
              };
            }

            return { ...sp, x: nextX, y: nextY, angle };
          })
          .filter((sp) => sp.x > -70 && sp.x < w + 70)
      );
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearTimeout(spawnTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleCatchSpider = (e, spider) => {
    e.stopPropagation();
    const w = window.innerWidth;
    const fleeRight = spider.x >= w * 0.5;
    setCaughtCount((c) => c + 1);

    const popId = Date.now() + Math.random();
    setPops((prev) => [...prev, { id: popId, x: spider.x, y: spider.y }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((p) => p.id !== popId));
    }, 850);

    setSpiders((prev) =>
      prev.map((sp) =>
        sp.id === spider.id
          ? {
              ...sp,
              fleeing: true,
              vx: fleeRight ? 340 : -340,
              vy: -90,
            }
          : sp
      )
    );
  };

  return (
    <div className={styles.atmosphereRoot} aria-hidden="true">
      {/* Right-edge faint vertical outlined EKALABYA (~12% opacity, never over paragraphs) */}
      <div
        className={styles.rightVerticalWord}
        style={{ transform: `translate3d(0, ${-scrollOffset % 120}px, 0)` }}
      >
        EKALABYA
      </div>

      {/* Roaming spiders */}
      {!reducedMotion &&
        spiders.map((sp) => (
          <button
            key={sp.id}
            type="button"
            onClick={(e) => handleCatchSpider(e, sp)}
            className={`${styles.roamingSpider} ${sp.fleeing ? styles.fleeing : ''}`}
            style={{
              transform: `translate3d(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${sp.angle.toFixed(1)}deg)`,
            }}
            aria-label="Playful roaming spider"
            tabIndex={-1}
          >
            <MiniSpiderSvg />
          </button>
        ))}

      {/* +1 Pop feedback */}
      {pops.map((p) => (
        <span
          key={p.id}
          className={styles.plusOne}
          style={{ left: `${p.x}px`, top: `${p.y}px` }}
        >
          +1
        </span>
      ))}

      {/* Compact spotted spider badge (shows once user clicks a roaming spider) */}
      {caughtCount > 0 && (
        <div className={styles.caughtPill}>
          <span className={styles.caughtDot} />
          <span>Spiders spotted: {caughtCount}</span>
        </div>
      )}
    </div>
  );
}

function THREE_CLAMP(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
