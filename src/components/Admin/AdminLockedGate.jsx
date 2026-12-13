'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import styles from './Admin.module.scss';

export default function AdminLockedGate() {
  const router = useRouter();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter the admin passcode.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Authentication failed.');
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError('Network error while verifying passcode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className={styles.lockedPage}>
      <div className={styles.lockedCard}>
        <div className={styles.lockedIcon} aria-hidden="true">
          <Lock size={22} />
        </div>
        <h1 className={styles.lockedTitle}>Admin Authentication Required</h1>
        <p className={styles.lockedDesc}>
          This route is protected on the server. Enter your passcode to continue.
        </p>

        <form onSubmit={handleSubmit} className={styles.lockedForm} noValidate>
          <div className={styles.inputWrap}>
            <label htmlFor="gate-passcode" className="sr-only">
              Admin Passcode
            </label>
            <input
              id="gate-passcode"
              type={showPasscode ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter passcode"
              autoComplete="current-password"
              disabled={loading}
              className={styles.input}
            />
            <button
              type="button"
              className={styles.toggleBtn}
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
            >
              {showPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && (
            <p className={styles.errorText} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" disabled={loading} className={styles.primaryBtn}>
            <span>{loading ? 'Verifying...' : 'Unlock Admin'}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
      </div>
    </main>
  );
}
