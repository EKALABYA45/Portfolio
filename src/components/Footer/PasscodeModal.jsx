'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, X, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import styles from './PasscodeModal.module.scss';

export default function PasscodeModal({ open, onClose }) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setPasscode('');
      setError('');
      setShowPasscode(false);
      return;
    }

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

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

      onClose();
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error while verifying passcode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="passcode-modal-title"
    >
      <div className={styles.modal}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close passcode modal"
        >
          <X size={18} />
        </button>

        <div className={styles.iconWrap} aria-hidden="true">
          <Lock size={20} />
        </div>

        <h2 id="passcode-modal-title" className={styles.title}>
          Admin Access
        </h2>
        <p className={styles.subtitle}>
          Enter the admin passcode to open the dashboard.
        </p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.inputWrap}>
            <label htmlFor="admin-passcode-input" className="sr-only">
              Admin Passcode
            </label>
            <input
              ref={inputRef}
              id="admin-passcode-input"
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

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            <span>{loading ? 'Verifying...' : 'Unlock Dashboard'}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
