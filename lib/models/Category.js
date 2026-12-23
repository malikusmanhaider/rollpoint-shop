import mongoose from 'mongoose';

const categoryFaqSchema = new mongoose.Schema({
  q: { type: String, default: '', trim: true },
  a: { type: String, default: '', trim: true },
}, { _id: false });

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
  tagline: { type: String, default: '', trim: true },
  image: { type: String, default: '', trim: true },
  seoTitle: { type: String, default: '', trim: true },
  seoDescription: { type: String, default: '', trim: true },
  guideHeading: { type: String, default: '', trim: true },
  guideText: { type: String, default: '', trim: true },
  faqs: { type: [categoryFaqSchema], default: [] },
  isPublished: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model('Category', categorySchema);

