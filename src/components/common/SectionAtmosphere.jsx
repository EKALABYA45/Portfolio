'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './SectionAtmosphere.module.scss';

export default function SectionAtmosphere({ variant = 'left' }) {
  const ref = useRef(null);
  const [shot, setShot] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShot(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShot(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isRight = variant === 'right';

  return (
    <div ref={ref} className={styles.wrap} aria-hidden="true">
      {/* Web-swing line shooting across on section enter */}
      <div className={`${styles.webSwingLine} ${shot ? styles.shot : ''}`} />

      {/* Soft slow-moving ambient section glow */}
      <div className={`${styles.ambientGlow} ${isRight ? styles.glowRight : styles.glowLeft}`} />

      {/* Corner spider web */}
      <svg
        viewBox="0 0 180 180"
        className={`${styles.cornerWeb} ${isRight ? styles.cornerRight : styles.cornerLeft}`}
        fill="none"
      >
        <g stroke="rgba(45, 212, 191, 0.16)" strokeWidth="0.9">
          <line x1="0" y1="0" x2="170" y2="12" />
          <line x1="0" y1="0" x2="152" y2="62" />
          <line x1="0" y1="0" x2="118" y2="118" />
          <line x1="0" y1="0" x2="62" y2="152" />
          <line x1="0" y1="0" x2="12" y2="170" />
          <path d="M52 4 Q48 24 36 36 Q24 48 4 52" />
          <path d="M98 7 Q88 44 68 68 Q44 88 7 98" />
          <path d="M144 10 Q126 66 96 96 Q66 126 10 144" />
        </g>
        <circle cx="36" cy="36" r="1.6" fill="rgba(226, 232, 240, 0.45)" />
        <circle cx="96" cy="96" r="1.4" fill="rgba(139, 92, 246, 0.55)" />
      </svg>

      {/* Delicate hanging silk thread + dew droplets on opposite margin */}
      <div className={`${styles.hangingThread} ${isRight ? styles.threadLeft : styles.threadRight}`}>
        <span className={styles.dewDot} style={{ top: '28%' }} />
        <span className={styles.dewDotPurple} style={{ top: '66%' }} />
        <span className={styles.dewTip} />
      </div>
    </div>
  );
}
