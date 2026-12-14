'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, RotateCcw, AlertCircle } from 'lucide-react';
import { getDefaultSiteSettings } from '@/lib/settingsDefaults';
import { useToast } from '../ui/ToastProvider';
import styles from './SettingsForm.module.scss';

export default function SettingsForm() {
  const router = useRouter();
  const { showToast } = useToast();

  const [form, setForm] = useState(() => getDefaultSiteSettings());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data?.error || 'Failed to load settings.');
        return;
      }
      if (data?.settings) {
        setForm(data.settings);
      }
    } catch {
      setError('Network error while loading settings.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Failed to save settings.');
        return;
      }

      if (data?.settings) {
        setForm(data.settings);
      }
      showToast({
        title: 'Settings saved',
        description: 'Public site content updated immediately.',
        variant: 'success',
      });
      router.refresh();
    } catch {
      setError('Network error while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setForm(getDefaultSiteSettings());
    showToast({
      title: 'Reset to default copy',
      description: 'Click Save Settings to persist to MongoDB.',
      variant: 'info',
    });
  };

  if (loading) {
    return <div className={styles.skeleton} aria-hidden="true" />;
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Availability & Hero */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Hero &amp; Availability</h2>
            <p className={styles.cardSub}>
              Changes apply directly to the Hero and Hire Me sections on the homepage.
            </p>
          </div>

          <label className={styles.toggleLabel}>
            <input
              type="checkbox"
              checked={Boolean(form.availableForFreelance)}
              onChange={(e) =>
                handleChange('availableForFreelance', e.target.checked)
              }
              className={styles.toggleInput}
            />
            <span className={styles.toggleTrack} aria-hidden="true">
              <span className={styles.toggleThumb} />
            </span>
            <span>Available for freelance</span>
          </label>
        </div>

        <div className={styles.field}>
          <label htmlFor="set-hero-title" className={styles.label}>
            Hero Title
          </label>
          <input
            id="set-hero-title"
            type="text"
            value={form.heroTitle}
            onChange={(e) => handleChange('heroTitle', e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="set-hero-intro" className={styles.label}>
            Hero Intro
          </label>
          <textarea
            id="set-hero-intro"
            rows={3}
            value={form.heroIntro}
            onChange={(e) => handleChange('heroIntro', e.target.value)}
            className={styles.textarea}
          />
        </div>
      </section>

      {/* About Section */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>About Section</h2>

        <div className={styles.field}>
          <label htmlFor="set-about-summary" className={styles.label}>
            About Summary
          </label>
          <textarea
            id="set-about-summary"
            rows={4}
            value={form.aboutSummary}
            onChange={(e) => handleChange('aboutSummary', e.target.value)}
            className={styles.textarea}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="set-about-journey" className={styles.label}>
            Developer Journey Paragraph
          </label>
          <textarea
            id="set-about-journey"
            rows={4}
            value={form.aboutJourney}
            onChange={(e) => handleChange('aboutJourney', e.target.value)}
            className={styles.textarea}
          />
        </div>
      </section>

      {/* Social Links & Contact Email */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Social Links &amp; Contact</h2>

        <div className={styles.threeCol}>
          <div className={styles.field}>
            <label htmlFor="set-email" className={styles.label}>
              Contact Email
            </label>
            <input
              id="set-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="set-github" className={styles.label}>
              GitHub URL
            </label>
            <input
              id="set-github"
              type="url"
              value={form.github}
              onChange={(e) => handleChange('github', e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="set-linkedin" className={styles.label}>
              LinkedIn URL
            </label>
            <input
              id="set-linkedin"
              type="url"
              value={form.linkedin}
              onChange={(e) => handleChange('linkedin', e.target.value)}
              className={styles.input}
            />
          </div>
        </div>
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={saving}
          className={styles.resetBtn}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Load Default Copy</span>
        </button>

        <button type="submit" disabled={saving} className={styles.saveBtn}>
          <Save size={16} aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>
    </form>
  );
}
