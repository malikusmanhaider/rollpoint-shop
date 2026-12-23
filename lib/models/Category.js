import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
  tagline: { type: String, default: '', trim: true },
  image: { type: String, default: '', trim: true },
  isPublished: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model('Category', categorySchema);

