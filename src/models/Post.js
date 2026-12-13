import mongoose from 'mongoose';

const PostMediaSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['photo', 'video'],
      required: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
      trim: true,
    },
    size: {
      type: Number,
      default: 0,
    },
    poster: {
      type: String,
      default: '',
      trim: true,
    },
    alt: {
      type: String,
      default: '',
      trim: true,
      maxlength: 240,
    },
    caption: {
      type: String,
      default: '',
      trim: true,
      maxlength: 240,
    },
  },
  { _id: false }
);

const PostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: [true, 'Post slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 220,
    },
    excerpt: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    body: {
      type: String,
      required: [true, 'Post body is required'],
      trim: true,
    },
    media: {
      type: [PostMediaSchema],
      default: [],
    },
    coverIndex: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    published: {
      type: Boolean,
      default: false,
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

PostSchema.index({ published: 1, pinned: -1, createdAt: -1 });
PostSchema.index({ tags: 1 });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
