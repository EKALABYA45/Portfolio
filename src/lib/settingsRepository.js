import { unstable_noStore as noStore } from 'next/cache';
import { connectDB } from './db.js';
import SiteSettings from '../models/SiteSettings.js';
import {
  getDefaultSiteSettings,
  mergeWithDefaultSettings,
  validateSettingsPayload,
  DEFAULT_ABOUT_JOURNEY,
} from './settingsDefaults.js';

export {
  DEFAULT_ABOUT_JOURNEY,
  getDefaultSiteSettings,
  mergeWithDefaultSettings,
  validateSettingsPayload,
};

export async function getPublicSiteSettings() {
  noStore();
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: 'default' }).lean();
    return {
      settings: mergeWithDefaultSettings(doc),
      fromDatabase: Boolean(doc),
    };
  } catch (err) {
    console.error('[settingsRepository] Falling back to defaults:', err?.message);
    return {
      settings: getDefaultSiteSettings(),
      fromDatabase: false,
    };
  }
}
