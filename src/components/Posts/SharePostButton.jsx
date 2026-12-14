'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import styles from './SharePostButton.module.scss';

export default function SharePostButton({ title }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <button type="button" onClick={handleShare} className={styles.shareBtn}>
      {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
      <span>{copied ? 'Link Copied' : 'Share'}</span>
    </button>
  );
}
