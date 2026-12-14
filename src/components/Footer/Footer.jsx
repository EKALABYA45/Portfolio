'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { scrollToTarget } from '@/lib/smoothScroll';
import PasscodeModal from './PasscodeModal';
import styles from './Footer.module.scss';

export default function Footer({ settings = null }) {
  const heroTitle = settings?.heroTitle || portfolioData.personal.title;
  const email = settings?.email || portfolioData.personal.email;
  const githubUrl = settings?.github || portfolioData.personal.github;
  const linkedinUrl = settings?.linkedin || portfolioData.personal.linkedin;

  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  const handleBackToTop = () => {
    scrollToTarget(0);
  };

  const handleAdminClick = async () => {
    try {
      const res = await fetch('/api/admin/auth/session', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (data?.authenticated) {
        router.push('/admin');
        return;
      }
    } catch {
      // Fallback to passcode modal if session probe fails
    }
    setModalOpen(true);
  };

  return (
    <>
      <footer className={styles.footer}>
        <div className={`container ${styles.inner}`}>
          <div className={styles.brandCol}>
            <button
              type="button"
              onClick={handleAdminClick}
              className={styles.adminMark}
              aria-label="Open admin passcode prompt"
              title="Admin Portal"
            >
              {portfolioData.personal.initials}
            </button>
            <div>
              <span className={styles.name}>{portfolioData.personal.name}</span>
              <span className={styles.role}>{heroTitle}</span>
            </div>
          </div>

          <div className={styles.linksCol}>
            <a
              href={`mailto:${email}`}
              className={styles.iconLink}
              aria-label="Send email"
            >
              <Mail size={17} />
            </a>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconLink}
              aria-label="GitHub profile"
            >
              <Github size={17} />
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconLink}
              aria-label="LinkedIn profile"
            >
              <Linkedin size={17} />
            </a>

            <button
              type="button"
              onClick={handleBackToTop}
              className={styles.topBtn}
              aria-label="Back to top"
            >
              <span>Top</span>
              <ArrowUp size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      <PasscodeModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
