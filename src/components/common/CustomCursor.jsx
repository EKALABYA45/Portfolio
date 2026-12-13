'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './CustomCursor.module.scss';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const wideScreen = window.matchMedia('(min-width: 1024px)').matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!finePointer || !wideScreen || reducedMotion) {
      return;
    }

    setEnabled(true);

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };
    let visible = false;
    let active = false;
    let rafId = 0;

    const setHoverState = (target) => {
      if (!ringRef.current || !dotRef.current) return;
      const interactive = target?.closest?.(
        'a, button, [role="button"], input, textarea, [data-cursor="interactive"]'
      );
      active = Boolean(interactive);
      ringRef.current.dataset.active = active ? 'true' : 'false';
      dotRef.current.dataset.active = active ? 'true' : 'false';
    };

    const handleMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible && dotRef.current && ringRef.current) {
        visible = true;
        dotRef.current.style.opacity = '1';
        ringRef.current.style.opacity = '1';
      }
      setHoverState(e.target);
    };

    const handleLeave = () => {
      visible = false;
      if (dotRef.current && ringRef.current) {
        dotRef.current.style.opacity = '0';
        ringRef.current.style.opacity = '0';
      }
    };

    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className={styles.cursorLayer} aria-hidden="true">
      <div ref={ringRef} className={styles.cursorRing} data-active="false" />
      <div ref={dotRef} className={styles.cursorDot} data-active="false" />
    </div>
  );
}
