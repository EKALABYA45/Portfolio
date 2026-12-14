'use client';

import { useState } from 'react';
import {
  Briefcase,
  Layout,
  Layers,
  Check,
  Send,
  AlertCircle,
} from 'lucide-react';
import { portfolioData } from '@/data/portfolio';
import { validateEnquiryPayload } from '@/lib/enquiryValidation';
import SectionHeader from '@/components/common/SectionHeader';
import styles from './HireMe.module.scss';

const SERVICE_ICONS = {
  'business-website': Briefcase,
  portfolio: Layout,
  'web-app': Layers,
};

const INITIAL_ENQUIRY = {
  name: '',
  contact: '',
  type: portfolioData.hireMe.websiteTypes[0],
  budget: portfolioData.hireMe.budgetRanges[1],
  message: '',
  website: '', // honeypot
};

function validateClientFields(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const contactVal = values.contact.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
  const digitsOnly = contactVal.replace(/\D/g, '');
  const isPhone =
    /^[+\d\s().-]{7,25}$/.test(contactVal) &&
    digitsOnly.length >= 7 &&
    digitsOnly.length <= 15;
  if (!isEmail && !isPhone) {
    errors.contact = 'Please enter a valid email address or phone number.';
  }
  if (!values.type.trim()) {
    errors.type = 'Please select a website type.';
  }
  if (!values.budget.trim()) {
    errors.budget = 'Please choose a budget range.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please share project details (at least 10 characters).';
  }
  return errors;
}

export default function HireMe({ settings = null }) {
  const isAvailable =
    typeof settings?.availableForFreelance === 'boolean'
      ? settings.availableForFreelance
      : true;
  const [form, setForm] = useState(INITIAL_ENQUIRY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateClientFields(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    const serverShape = validateEnquiryPayload(form);
    if (!serverShape.valid) {
      setSubmitError(serverShape.error);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitted(false);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setSubmitError(
          data?.error || 'Could not submit your enquiry. Please try again.'
        );
        return;
      }

      setSubmitted(true);
      setForm(INITIAL_ENQUIRY);
    } catch {
      setSubmitError('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="hire" className={styles.section}>
      <div className="container">
        <div className={styles.availabilityRow}>
          <span
            className={`${styles.availabilityBadge} ${
              isAvailable ? styles.available : styles.unavailable
            }`}
          >
            <span className={styles.statusDot} aria-hidden="true" />
            {isAvailable
              ? 'Available for freelance & contract builds'
              : 'Currently booked — open for upcoming project enquiries'}
          </span>
        </div>

        <SectionHeader
          eyebrow="05B / Hire Me"
          title={
            isAvailable
              ? 'Available for freelance builds and custom web development.'
              : 'Custom web builds & project enquiries.'
          }
          subtitle="Clear scope, clean architecture, and reliable delivery across business websites, portfolios, and full-stack web apps."
        />

        {/* Services */}
        <div className={styles.servicesGrid}>
          {portfolioData.hireMe.services.map((service) => {
            const Icon = SERVICE_ICONS[service.id] || Briefcase;
            return (
              <article
                key={service.id}
                className={styles.serviceCard}
                data-accent={service.accent}
              >
                <span className={styles.serviceIcon} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
                <p className={styles.serviceDesc}>{service.description}</p>
                <ul className={styles.deliverables}>
                  {service.deliverables.map((item) => (
                    <li key={item}>
                      <Check size={14} className={styles.checkIcon} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Process + Enquiry Form */}
        <div className={styles.lowerGrid}>
          <div className={styles.processCard}>
            <span className={styles.blockEyebrow}>My Process</span>
            <h3 className={styles.blockTitle}>How we go from idea to launch</h3>

            <ol className={styles.processList}>
              {portfolioData.hireMe.process.map((step) => (
                <li key={step.step} className={styles.processItem}>
                  <span className={styles.stepNum}>{step.step}</span>
                  <div>
                    <h4 className={styles.stepTitle}>{step.title}</h4>
                    <p className={styles.stepDetail}>{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
            <div className={styles.formHeader}>
              <span className={styles.blockEyebrow}>Project Enquiry</span>
              <h3 className={styles.blockTitle}>Tell me about your project</h3>
            </div>

            {/* Honeypot anti-spam field */}
            <div className={styles.honeypotField} aria-hidden="true">
              <label htmlFor="hire-website">Website</label>
              <input
                id="hire-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.field}>
                <label htmlFor="hire-name" className={styles.label}>
                  Your Name
                </label>
                <input
                  id="hire-name"
                  name="name"
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'hire-error-name' : undefined}
                  className={styles.input}
                />
                {errors.name && (
                  <span id="hire-error-name" className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="hire-contact" className={styles.label}>
                  Email or Phone
                </label>
                <input
                  id="hire-contact"
                  name="contact"
                  type="text"
                  placeholder="you@domain.com or +91..."
                  value={form.contact}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={errors.contact ? 'hire-error-contact' : undefined}
                  className={styles.input}
                />
                {errors.contact && (
                  <span id="hire-error-contact" className={styles.errorText} role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.contact}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.field}>
                <label htmlFor="hire-type" className={styles.label}>
                  Type of Website
                </label>
                <select
                  id="hire-type"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  disabled={submitting}
                  className={styles.select}
                >
                  {portfolioData.hireMe.websiteTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="hire-budget" className={styles.label}>
                  Budget Range
                </label>
                <select
                  id="hire-budget"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  disabled={submitting}
                  className={styles.select}
                >
                  {portfolioData.hireMe.budgetRanges.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="hire-message" className={styles.label}>
                Project Details
              </label>
              <textarea
                id="hire-message"
                name="message"
                rows={4}
                placeholder="Briefly describe goals, features, and target timeline..."
                value={form.message}
                onChange={handleChange}
                disabled={submitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'hire-error-message' : undefined}
                className={styles.textarea}
              />
              {errors.message && (
                <span id="hire-error-message" className={styles.errorText} role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.message}
                </span>
              )}
            </div>

            {submitError && (
              <p className={styles.submitErrorBanner} role="alert">
                <AlertCircle size={15} aria-hidden="true" />
                <span>{submitError}</span>
              </p>
            )}

            <div className={styles.submitRow}>
              <button type="submit" disabled={submitting} className={styles.submitBtn}>
                <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                <Send size={16} aria-hidden="true" />
              </button>

              {submitted && (
                <p className={styles.successNote} role="status">
                  <Check size={15} aria-hidden="true" />
                  <span>
                    Thank you! Your enquiry has been received and saved.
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
