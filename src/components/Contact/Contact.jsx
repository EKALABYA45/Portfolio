'use client';

import { useState } from 'react';
import {
  Mail,
  Github,
  Linkedin,
  MapPin,
  Copy,
  Check,
  Send,
  AlertCircle,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import SectionHeader from '@/components/common/SectionHeader';
import styles from './Contact.module.scss';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

function validateForm(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = 'Please add a brief subject.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please write a message (at least 10 characters).';
  }
  return errors;
}

export default function Contact({ settings = null }) {
  const contactEmail = settings?.email || portfolioData.personal.email;
  const linkedinUrl = settings?.linkedin || portfolioData.personal.linkedin;
  const githubUrl = settings?.github || portfolioData.personal.github;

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

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitted) setSubmitted(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const mailSubject = encodeURIComponent(form.subject.trim());
    const mailBody = encodeURIComponent(
      `Hi Ekalabya,\n\nFrom: ${form.name.trim()} (${form.email.trim()})\n\n${form.message.trim()}`
    );

    window.location.href = `mailto:${contactEmail}?subject=${mailSubject}&body=${mailBody}`;
    setSubmitted(true);
    setForm(INITIAL_FORM);
  };

  return (
    <section id="contact" className={styles.contact}>
      <div className="container">
        <SectionHeader
          eyebrow="06 / Contact"
          title="Let’s build something meaningful together."
          subtitle="Open to full-stack development roles, cloud engineering internships, and collaborative technical projects."
        />

        <div className={styles.grid}>
          {/* Left: Direct Channels */}
          <div className={styles.infoCol}>
            <div className={styles.channelCard}>
              <span className={styles.channelLabel}>Direct Email</span>
              <a
                href={`mailto:${contactEmail}`}
                className={styles.emailLink}
              >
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

          {/* Right: Validated Contact Form */}
          <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
            <div className={styles.formRow}>
              <div className={styles.field}>
                <label htmlFor="contact-name" className={styles.label}>
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Recruiter or collaborator name"
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'error-name' : undefined}
                  className={styles.input}
                />
                {errors.name && (
                  <span id="error-name" className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="contact-email" className={styles.label}>
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'error-email' : undefined}
                  className={styles.input}
                />
                {errors.email && (
                  <span id="error-email" className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-subject" className={styles.label}>
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Role opportunity, project inquiry, or collaboration"
                value={form.subject}
                onChange={handleChange}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'error-subject' : undefined}
                className={styles.input}
              />
              {errors.subject && (
                <span id="error-subject" className={styles.errorText} role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.subject}
                </span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-message" className={styles.label}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Share a brief note about your team, role, or project..."
                value={form.message}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'error-message' : undefined}
                className={styles.textarea}
              />
              {errors.message && (
                <span id="error-message" className={styles.errorText} role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.message}
                </span>
              )}
            </div>

            <div className={styles.submitRow}>
              <button type="submit" className={styles.submitBtn}>
                <span>Send Message</span>
                <Send size={16} aria-hidden="true" />
              </button>

              {submitted && (
                <p className={styles.successNote} role="status">
                  <Check size={15} aria-hidden="true" />
                  <span>
                    Opening your email client addressed to {portfolioData.personal.email}.
                  </span>
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
