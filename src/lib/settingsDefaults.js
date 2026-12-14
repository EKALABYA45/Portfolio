import { portfolioData } from '../data/portfolio.js';
import { isValidOptionalHttpUrl } from './projectsValidation.js';

export const DEFAULT_ABOUT_JOURNEY =
  'Starting with strong computer science foundations during my BCA at GIET University (9.22 CGPA), I progressed into serverless Python and AWS development during my Industry Exposure Program at Hebbale Academy, won the Agentic AI Hackathon 2025 with a multi-agent automation system, and am now pursuing my MCA at IGIT Sarang.';

export function getDefaultSiteSettings() {
  return {
    heroTitle: portfolioData.personal.title,
    heroIntro: portfolioData.personal.heroIntro,
    aboutSummary: portfolioData.summary,
    aboutJourney: DEFAULT_ABOUT_JOURNEY,
    email: portfolioData.personal.email,
    github: portfolioData.personal.github,
    linkedin: portfolioData.personal.linkedin,
    availableForFreelance: true,
  };
}

export function mergeWithDefaultSettings(doc) {
  const defaults = getDefaultSiteSettings();
  if (!doc) return defaults;

  return {
    heroTitle: doc.heroTitle?.trim() || defaults.heroTitle,
    heroIntro: doc.heroIntro?.trim() || defaults.heroIntro,
    aboutSummary: doc.aboutSummary?.trim() || defaults.aboutSummary,
    aboutJourney: doc.aboutJourney?.trim() || defaults.aboutJourney,
    email: doc.email?.trim() || defaults.email,
    github: doc.github?.trim() || defaults.github,
    linkedin: doc.linkedin?.trim() || defaults.linkedin,
    availableForFreelance:
      typeof doc.availableForFreelance === 'boolean'
        ? doc.availableForFreelance
        : defaults.availableForFreelance,
  };
}

export function validateSettingsPayload(raw) {
  const heroTitle = typeof raw?.heroTitle === 'string' ? raw.heroTitle.trim() : '';
  const heroIntro = typeof raw?.heroIntro === 'string' ? raw.heroIntro.trim() : '';
  const aboutSummary =
    typeof raw?.aboutSummary === 'string' ? raw.aboutSummary.trim() : '';
  const aboutJourney =
    typeof raw?.aboutJourney === 'string' ? raw.aboutJourney.trim() : '';
  const email = typeof raw?.email === 'string' ? raw.email.trim() : '';
  const github = typeof raw?.github === 'string' ? raw.github.trim() : '';
  const linkedin = typeof raw?.linkedin === 'string' ? raw.linkedin.trim() : '';

  if (!heroTitle || heroTitle.length < 3 || heroTitle.length > 200) {
    return { valid: false, error: 'Hero title must be between 3 and 200 characters.' };
  }
  if (!heroIntro || heroIntro.length < 10 || heroIntro.length > 450) {
    return { valid: false, error: 'Hero intro must be between 10 and 450 characters.' };
  }
  if (!aboutSummary || aboutSummary.length < 20 || aboutSummary.length > 1400) {
    return {
      valid: false,
      error: 'About summary must be between 20 and 1400 characters.',
    };
  }
  if (aboutJourney.length > 1400) {
    return { valid: false, error: 'About journey cannot exceed 1400 characters.' };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: 'Please provide a valid contact email address.' };
  }
  if (!github || !isValidOptionalHttpUrl(github)) {
    return { valid: false, error: 'GitHub URL must be a valid http:// or https:// URL.' };
  }
  if (!linkedin || !isValidOptionalHttpUrl(linkedin)) {
    return { valid: false, error: 'LinkedIn URL must be a valid http:// or https:// URL.' };
  }

  return {
    valid: true,
    data: {
      heroTitle,
      heroIntro,
      aboutSummary,
      aboutJourney,
      email,
      github,
      linkedin,
      availableForFreelance: Boolean(raw?.availableForFreelance),
    },
  };
}
