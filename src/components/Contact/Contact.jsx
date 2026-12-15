'use client';

import { useState } from 'react';
import {
  Mail,
  Linkedin,
  Github,
  MapPin,
  Copy,
  Check,
  Send,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  MessageSquare,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { isValidContactValue } from '@/lib/enquiryValidation';
import SectionHeader from '@/components/common/SectionHeader';
import SectionAtmosphere from '@/components/common/SectionAtmosphere';
import styles from './Contact.module.scss';

const WEBSITE_TYPE_OPTIONS = portfolioData.hireMe?.websiteTypes || [
  'Business Website',
  'Portfolio',
  'Web App',
  'Other',
];
const BUDGET_RANGE_OPTIONS = portfolioData.hireMe?.budgetRanges || [
  'Under ₹15,000 ($200)',
  '₹15,000 – ₹35,000 ($200 – $450)',
  '₹35,000 – ₹75,000 ($450 – $900)',
  '₹75,000+ ($900+)',
  'Let’s Discuss Scope',
];

const INITIAL_FORM = {
  name: '',
  contact: '',
  type: WEBSITE_TYPE_OPTIONS[0],
  budget: BUDGET_RANGE_OPTIONS[1] || BUDGET_RANGE_OPTIONS[0],
  message: '',
  website: '', // honeypot
};

function validateClient(values, mode) {
  const nextErrors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    nextErrors.name = 'Please enter your name.';
  }
  if (!isValidContactValue(values.contact)) {
    nextErrors.contact = 'Enter a valid email address or phone number.';
  }
  if (mode === 'website' && !values.type.trim()) {
    nextErrors.type = 'Please choose a website type.';
  }
  if (mode === 'website' && !values.budget.trim()) {
    nextErrors.budget = 'Please choose a budget range.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    nextErrors.message = 'Please write at least 10 characters.';
  }
  return nextErrors;
}

export default function Contact({ settings = null }) {
  const contactEmail = settings?.email || portfolioData.personal.email;
  const linkedinUrl = settings?.linkedin || portfolioData.personal.linkedin;
  const githubUrl = settings?.github || portfolioData.personal.github;
  const isAvailable =
    typeof settings?.availableForFreelance === 'boolean'
      ? settings.availableForFreelance
      : true;

  const linkedinHandle = (() => {
    try {
      const path = new URL(linkedinUrl).pathname.replace(/\/$/, '');
      return path || '/in/ekalabyameher';
    } catch {
      return '/in/ekalabyameher';
    }
  })();

  const githubHandle = (() => {
    try {
      const segment = new URL(githubUrl).pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
      return segment ? `@${segment}` : '@EKALABYA45';
    } catch {
      return '@EKALABYA45';
    }
  })();

  const [mode, setMode] = useState('website'); // 'website' | 'hello'
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitted) setSubmitted(false);
    if (submitError) setSubmitError('');
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setSubmitError('');
    setSubmitted(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateClient(form, mode);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitted(false);

    try {
      const payload =
        mode === 'hello'
          ? {
              mode: 'hello',
              name: form.name,
              contact: form.contact,
              type: 'Just say hello',
              budget: 'General Message',
              message: form.message,
              website: form.website,
            }
          : {
              mode: 'website',
              ...form,
            };

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSubmitError(
          data?.error || 'Could not send your message. Please try again.'
        );
        return;
      }

      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError('Network error while sending. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className={styles.contact}>
      <SectionAtmosphere variant="left" />

      <div className={`container ${styles.innerContainer}`}>
        <div className={styles.availabilityRow}>
          <span
            className={`${styles.availabilityBadge} ${
              isAvailable ? styles.available : styles.unavailable
            }`}
          >
            <span className={styles.statusDot} aria-hidden="true" />
            {isAvailable
              ? 'Open for freelance builds & engineering roles'
              : 'Currently booked — open for future enquiries'}
          </span>
        </div>

        <SectionHeader
          eyebrow="06 / Let's Talk"
          title="Let’s build something meaningful together."
          subtitle="Start a website project or just say hello — all messages save directly to my enquiry inbox."
        />

        <div className={styles.grid}>
          {/* Left: Direct Channels + Compact Services Summary */}
          <div className={styles.infoCol}>
            <div className={styles.channelCard}>
              <span className={styles.channelLabel}>Direct Email</span>
              <a href={`mailto:${contactEmail}`} className={styles.emailLink}>
                <Mail size={18} aria-hidden="true" />
                <span>{contactEmail}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className={styles.copyBtn}
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Email copied' : 'Copy address'}</span>
              </button>
            </div>

            <div className={styles.servicesStrip}>
              <span className={styles.channelLabel}>What I Build</span>
              <div className={styles.serviceChips}>
                {portfolioData.hireMe.services.map((srv) => (
                  <span key={srv.id} className={styles.serviceChip}>
                    {srv.title}
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.socialGrid}>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialCard}
              >
                <Linkedin size={20} className={styles.socialIcon} aria-hidden="true" />
                <div>
                  <span className={styles.socialTitle}>LinkedIn</span>
                  <span className={styles.socialSub}>{linkedinHandle}</span>
                </div>
              </a>

              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialCard}
              >
                <Github size={20} className={styles.socialIcon} aria-hidden="true" />
                <div>
                  <span className={styles.socialTitle}>GitHub</span>
                  <span className={styles.socialSub}>{githubHandle}</span>
                </div>
              </a>
            </div>

            <div className={styles.locationCard}>
              <MapPin size={18} className={styles.locationIcon} aria-hidden="true" />
              <div>
                <p className={styles.locationPrimary}>{portfolioData.personal.location}</p>
                <p className={styles.locationSub}>
                  Languages: {portfolioData.personal.languages.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Merged "Let's Talk" Form */}
          <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
            {/* Choice Toggle: "I need a website" vs "Just say hello" */}
            <div className={styles.modeSwitch} role="tablist" aria-label="Message purpose">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'website'}
                onClick={() => handleModeSwitch('website')}
                className={`${styles.modeTab} ${mode === 'website' ? styles.modeTabActive : ''}`}
              >
                <Briefcase size={15} aria-hidden="true" />
                <span>I need a website</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'hello'}
                onClick={() => handleModeSwitch('hello')}
                className={`${styles.modeTab} ${mode === 'hello' ? styles.modeTabActive : ''}`}
              >
                <MessageSquare size={15} aria-hidden="true" />
                <span>Just say hello</span>
              </button>
            </div>

            {/* Honeypot field */}
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="talk-website">
                Website
                <input
                  id="talk-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className={styles.formRow}>
              <div className={styles.field}>
                <label htmlFor="talk-name" className={styles.label}>
                  Your Name
                </label>
                <input
                  id="talk-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name or organization"
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  className={styles.input}
                />
                {errors.name && (
                  <span className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="talk-contact" className={styles.label}>
                  Email or Phone
                </label>
                <input
                  id="talk-contact"
                  name="contact"
                  type="text"
                  autoComplete="email"
                  placeholder="you@company.com or +91 ..."
                  value={form.contact}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.contact)}
                  className={styles.input}
                />
                {errors.contact && (
                  <span className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.contact}
                  </span>
                )}
              </div>
            </div>

            {mode === 'website' && (
              <div className={styles.formRow}>
                <div className={styles.field}>
                  <label htmlFor="talk-type" className={styles.label}>
                    Website Type
                  </label>
                  <select
                    id="talk-type"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.type)}
                    className={styles.input}
                  >
                    {WEBSITE_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.type && (
                    <span className={styles.errorText} role="alert">
                      <AlertCircle size={13} aria-hidden="true" />
                      {errors.type}
                    </span>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="talk-budget" className={styles.label}>
                    Budget Range
                  </label>
                  <select
                    id="talk-budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.budget)}
                    className={styles.input}
                  >
                    {BUDGET_RANGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.budget && (
                    <span className={styles.errorText} role="alert">
                      <AlertCircle size={13} aria-hidden="true" />
                      {errors.budget}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="talk-message" className={styles.label}>
                {mode === 'website' ? 'Project Details' : 'Message'}
              </label>
              <textarea
                id="talk-message"
                name="message"
                rows={4}
                placeholder={
                  mode === 'website'
                    ? 'Tell me about your project goals, features, and timeline...'
                    : 'Share a note about your team, role, or idea...'
                }
                value={form.message}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message)}
                className={styles.textarea}
              />
              {errors.message && (
                <span className={styles.errorText} role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.message}
                </span>
              )}
            </div>

            {submitError && (
              <div className={styles.errorBanner} role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className={styles.submitRow}>
              <button
                type="submit"
                disabled={submitting}
                className={styles.submitBtn}
              >
                <Send size={16} aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Sending...'
                    : mode === 'website'
                    ? 'Send Enquiry'
                    : 'Send Message'}
                </span>
              </button>

              {submitted && (
                <span className={styles.successNote} role="status">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    Received! Saved to enquiries — I will respond shortly.
                  </span>
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
