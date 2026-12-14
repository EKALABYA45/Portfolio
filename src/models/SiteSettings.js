import mongoose from 'mongoose';

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
    },
    heroTitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    heroIntro: {
      type: String,
      default: '',
      trim: true,
      maxlength: 450,
    },
    aboutSummary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1400,
    },
    aboutJourney: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1400,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180,
    },
    github: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    linkedin: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    availableForFreelance: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', SiteSettingsSchema);
