'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { scrollToTarget } from '@/lib/smoothScroll';
import styles from './Navbar.module.scss';

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [spiderClimb, setSpiderClimb] = useState(false);
  const spiderSwingRef = useRef(null);

  useEffect(() => {
    let prevY = window.scrollY || 0;
    let angle = 0;
    let angleVel = 0;
    let rafId = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const y = window.scrollY || 0;
      const dy = y - prevY;
      prevY = y;

      setScrolled(y > 24);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(progress);

      if (!reduced) {
        const limit = window.innerWidth < 768 ? 10 : 22;
        angleVel += Math.max(-limit, Math.min(limit, dy * 0.38));
      }
    };

    const tickSwing = () => {
      rafId = window.requestAnimationFrame(tickSwing);
      if (reduced || !spiderSwingRef.current) return;
      const maxSwing = window.innerWidth < 768 ? 12 : 24;
      angleVel += -angle * 0.14;
      angleVel *= 0.86;
      angle = Math.max(-maxSwing, Math.min(maxSwing, angle + angleVel * 0.18));
      spiderSwingRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    };

    onScroll();
    if (!reduced) {
      rafId = window.requestAnimationFrame(tickSwing);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSpiderClick = () => {
    if (spiderClimb) return;
    setSpiderClimb(true);
    window.setTimeout(() => setSpiderClimb(false), 780);
  };

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const resolveHref = (href) => {
    if (href.startsWith('#') && !isHome) {
      return `/${href}`;
    }
    return href;
  };

  const handleNavClick = (e, href) => {
    setMenuOpen(false);
    if (href.startsWith('#') && isHome) {
      e.preventDefault();
      scrollToTarget(href);
    }
  };

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}
      role="banner"
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandGroup}>
          <Link
            href={resolveHref('#hero')}
            className={styles.brand}
            onClick={(e) => handleNavClick(e, '#hero')}
            aria-label={`${portfolioData.personal.name} — Back to top`}
          >
            <img
              src={portfolioData.personal.photos.about}
              alt=""
              className={styles.brandAvatar}
              aria-hidden="true"
            />
            <span className={styles.brandName}>
              {portfolioData.personal.name}
            </span>
          </Link>

          {/* Navbar Spider hanging on silk thread near logo */}
          <div className={styles.navSpiderRig} aria-hidden="false">
            <div ref={spiderSwingRef} className={styles.navSpiderPivot}>
              <span
                className={`${styles.navSpiderThread} ${spiderClimb ? styles.climbing : ''}`}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={handleSpiderClick}
                className={`${styles.navSpiderBtn} ${spiderClimb ? styles.climbingBtn : ''}`}
                aria-label="Navbar spider — click to climb up and drop"
                title="Click to make the spider climb"
              >
                <svg viewBox="0 0 28 28" width="18" height="18" fill="none" aria-hidden="true">
                  <g stroke="#2DD4BF" strokeWidth="1.25" strokeLinecap="round">
                    <path d="M11 12 L6 7 L3 9" />
                    <path d="M10 14 L4 13 L2 16" />
                    <path d="M10 16 L5 18 L4 22" />
                    <path d="M11 18 L8 22 L7 25" />
                    <path d="M17 12 L22 7 L25 9" />
                    <path d="M18 14 L24 13 L26 16" />
                    <path d="M18 16 L23 18 L24 22" />
                    <path d="M17 18 L20 22 L21 25" />
                  </g>
                  <ellipse cx="14" cy="11" rx="3.4" ry="4.4" fill="#141422" stroke="#8B5CF6" strokeWidth="1" />
                  <circle cx="14" cy="17.5" r="2.4" fill="#1b1c2e" stroke="#2DD4BF" strokeWidth="0.9" />
                  <polygon points="14,9 15.2,11.2 14,13.4 12.8,11.2" fill="#E11D48" />
                  <circle cx="13" cy="18.4" r="0.7" fill="#2DD4BF" />
                  <circle cx="15" cy="18.4" r="0.7" fill="#2DD4BF" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Primary Navigation">
          <ul className={styles.navList}>
            {portfolioData.navLinks.map((item) => {
              const isActive =
                !item.href.startsWith('#') && pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={resolveHref(item.href)}
                    className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                    onClick={(e) => handleNavClick(e, item.href)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.actions}>
          <Link
            href={resolveHref('#contact')}
            className={styles.ctaButton}
            onClick={(e) => handleNavClick(e, '#contact')}
          >
            <span>Get in Touch</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div
        className={styles.progressBar}
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <div
        id="mobile-nav-drawer"
        className={`${styles.mobileDrawer} ${menuOpen ? styles.mobileDrawerOpen : ''}`}
        hidden={!menuOpen}
      >
        <nav aria-label="Mobile Navigation">
          <ul className={styles.mobileList}>
            {portfolioData.navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={resolveHref(item.href)}
                  className={styles.mobileLink}
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
