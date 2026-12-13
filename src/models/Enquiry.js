import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    contact: {
      type: String,
      required: [true, 'Email or phone is required'],
      trim: true,
      maxlength: 180,
    },
    type: {
      type: String,
      required: [true, 'Website type is required'],
      trim: true,
      maxlength: 100,
    },
    budget: {
      type: String,
      required: [true, 'Budget range is required'],
      trim: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'closed'],
      default: 'new',
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  }
);

EnquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Enquiry ||
  mongoose.model('Enquiry', EnquirySchema);
