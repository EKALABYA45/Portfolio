'use client';

import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(progress);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
