'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './CustomCursor.module.scss';

const MAX_TRAIL_POINTS = 10;

export default function CustomCursor() {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith('/admin'));

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailLineRef = useRef(null);
  const rippleRef = useRef(null);

  const [enabled, setEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || isAdminRoute) {
      document.documentElement.classList.remove('em-spider-cursor');
      setEnabled(false);
      return;
    }

    const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateSupport = () => {
      const fine = hoverMedia.matches;
      const reduced = motionMedia.matches;
      setReducedMotion(reduced);
      setEnabled(fine);
      if (fine) {
        document.documentElement.classList.add('em-spider-cursor');
      } else {
        document.documentElement.classList.remove('em-spider-cursor');
      }
    };

    updateSupport();
    hoverMedia.addEventListener?.('change', updateSupport);
    motionMedia.addEventListener?.('change', updateSupport);

    return () => {
      document.documentElement.classList.remove('em-spider-cursor');
      hoverMedia.removeEventListener?.('change', updateSupport);
      motionMedia.removeEventListener?.('change', updateSupport);
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (!enabled || isAdminRoute) return;

    const pos = { x: -100, y: -100 };
    const prevPos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    const trail = [];
    let trailOpacity = 0;
    let visible = false;
    let pressed = false;
    let mode = 'default'; // 'default' | 'interactive' | 'target' | 'text'
    let rafId = 0;
    let rippleTimeout = 0;

    const classifyTarget = (target) => {
      if (!target || typeof target.closest !== 'function') return 'default';

      if (
        target.closest(
          'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]'
        )
      ) {
        return 'text';
      }

      if (
        target.closest(
          '[aria-label="Playful roaming spider"], [data-roaming-spider="true"]'
        )
      ) {
        return 'target';
      }

      if (
        target.closest(
          'a, button, [role="button"], [data-cursor="interactive"]'
        )
      ) {
        return 'interactive';
      }

      return 'default';
    };

    const syncCursorAttrs = () => {
      if (ringRef.current) {
        ringRef.current.dataset.mode = mode;
        ringRef.current.dataset.pressed = pressed ? 'true' : 'false';
      }
      if (dotRef.current) {
        dotRef.current.dataset.mode = mode;
        dotRef.current.dataset.pressed = pressed ? 'true' : 'false';
      }
    };

    const handleMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (prevPos.x < 0) {
        prevPos.x = pos.x;
        prevPos.y = pos.y;
        ring.x = pos.x;
        ring.y = pos.y;
      }

      const nextMode = classifyTarget(e.target);
      if (nextMode !== mode) {
        mode = nextMode;
        syncCursorAttrs();
      }

      const isText = mode === 'text';
      if (!visible) visible = true;

      if (dotRef.current && ringRef.current) {
        const op = isText ? '0' : '1';
        dotRef.current.style.opacity = op;
        ringRef.current.style.opacity = op;
      }
    };

    const handleDown = (e) => {
      if (mode === 'text') return;
      pressed = true;
      syncCursorAttrs();

      if (!reducedMotion && rippleRef.current) {
        const el = rippleRef.current;
        el.style.left = `${e.clientX}px`;
        el.style.top = `${e.clientY}px`;
        el.classList.remove(styles.rippleActive);
        // Trigger reflow cleanly so consecutive rapid clicks restart ripple
        void el.offsetWidth;
        el.classList.add(styles.rippleActive);
        window.clearTimeout(rippleTimeout);
        rippleTimeout = window.setTimeout(() => {
          el.classList.remove(styles.rippleActive);
        }, 440);
      }
    };

    const handleUp = () => {
      if (!pressed) return;
      pressed = false;
      syncCursorAttrs();
    };

    const handleLeave = () => {
      visible = false;
      trail.length = 0;
      if (dotRef.current && ringRef.current) {
        dotRef.current.style.opacity = '0';
        ringRef.current.style.opacity = '0';
      }
      if (trailLineRef.current) {
        trailLineRef.current.setAttribute('points', '');
        trailLineRef.current.style.opacity = '0';
      }
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible) return;

      const lerpFactor = reducedMotion ? 1 : 0.2;
      ring.x += (pos.x - ring.x) * lerpFactor;
      ring.y += (pos.y - ring.y) * lerpFactor;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x.toFixed(1)}px, ${ring.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      // Thin silk trail while moving fast (disabled under prefers-reduced-motion)
      if (!reducedMotion && trailLineRef.current) {
        const speed = Math.hypot(pos.x - prevPos.x, pos.y - prevPos.y);
        prevPos.x = pos.x;
        prevPos.y = pos.y;

        if (speed > 4.5 && mode !== 'text') {
          trail.push({ x: pos.x, y: pos.y });
          if (trail.length > MAX_TRAIL_POINTS) {
            trail.shift();
          }
          trailOpacity = Math.min(0.62, trailOpacity + 0.18);
        } else {
          trailOpacity = Math.max(0, trailOpacity - 0.045);
          if (trailOpacity <= 0.02 && trail.length > 0) {
            trail.shift();
          }
        }

        if (trail.length >= 2 && trailOpacity > 0.02) {
          const pts = trail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
          trailLineRef.current.setAttribute('points', pts);
          trailLineRef.current.style.opacity = trailOpacity.toFixed(3);
        } else {
          trailLineRef.current.style.opacity = '0';
        }
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(rippleTimeout);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, isAdminRoute, reducedMotion]);

  if (!enabled || isAdminRoute) return null;

  return (
    <div className={styles.cursorLayer} aria-hidden="true">
      {/* Fast-movement thin silk trail */}
      {!reducedMotion && (
        <svg className={styles.trailSvg}>
          <polyline
            ref={trailLineRef}
            fill="none"
            stroke="rgba(45, 212, 191, 0.72)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Short web-shaped click ripple */}
      <div ref={rippleRef} className={styles.clickRipple}>
        <svg viewBox="0 0 44 44" width="44" height="44" fill="none">
          <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
            <line x1="22" y1="2" x2="22" y2="11" />
            <line x1="22" y1="33" x2="22" y2="42" />
            <line x1="4.7" y1="12" x2="12.5" y2="16.5" />
            <line x1="29.5" y1="27.5" x2="39.3" y2="32" />
            <line x1="39.3" y1="12" x2="29.5" y2="16.5" />
            <line x1="12.5" y1="27.5" x2="4.7" y2="32" />
            <circle cx="22" cy="22" r="16" strokeDasharray="6 4" />
          </g>
        </svg>
      </div>

      {/* Lerp-following spider-web ring / target reticle */}
      <div
        ref={ringRef}
        className={styles.cursorWebRing}
        data-mode="default"
        data-pressed="false"
      >
        {/* 6-spoke delicate web ring */}
        <svg viewBox="0 0 48 48" className={styles.webSvg} fill="none">
          <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
            {/* 6 radial spokes */}
            <line x1="24" y1="4" x2="24" y2="44" strokeOpacity="0.48" />
            <line x1="6.7" y1="14" x2="41.3" y2="34" strokeOpacity="0.48" />
            <line x1="41.3" y1="14" x2="6.7" y2="34" strokeOpacity="0.48" />
            {/* Catenary hexagonal web rings */}
            <path
              d="M24 7 Q31.5 11.5 38.7 15.5 Q38.7 24 38.7 32.5 Q31.5 36.5 24 41 Q16.5 36.5 9.3 32.5 Q9.3 24 9.3 15.5 Q16.5 11.5 24 7 Z"
              strokeOpacity="0.88"
            />
            <path
              d="M24 13.5 Q28.5 16.5 33.1 18.8 Q33.1 24 33.1 29.2 Q28.5 31.5 24 34.5 Q19.5 31.5 14.9 29.2 Q14.9 24 14.9 18.8 Q19.5 16.5 24 13.5 Z"
              strokeOpacity="0.48"
            />
          </g>
        </svg>

        {/* Small target reticle shown over roaming spiders */}
        <svg viewBox="0 0 48 48" className={styles.targetSvg} fill="none">
          <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="1.35" strokeDasharray="4 3" />
          <path
            d="M24 4 V11 M24 37 V44 M4 24 H11 M37 24 H44"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="4" stroke="#E11D48" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Instant glowing center dot */}
      <div
        ref={dotRef}
        className={styles.cursorDot}
        data-mode="default"
        data-pressed="false"
      />
    </div>
  );
}
