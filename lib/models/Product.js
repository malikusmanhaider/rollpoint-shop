import mongoose from 'mongoose';

const variationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, default: null },
  oldPrice: { type: Number, default: null },
  image: { type: String, default: '' },
  stock: { type: Number, default: null },
}, { _id: false });

const productSchema = new mongoose.Schema({
  id: { type: String, unique: true, index: true, required: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, default: null },
  discount: { type: Number, default: 0 },
  images: { type: [String], default: [] },
  shortDescription: { type: String, default: '', trim: true },
  description: { type: String, default: '', trim: true },
  specifications: { type: Map, of: String, default: {} },
  category: { type: String, required: true, trim: true, index: true },
  categoryName: { type: String, trim: true },
  stock: { type: Number, default: 0, min: 0 },
  keywords: { type: [String], default: [] },
  featured: { type: Boolean, default: false, index: true },
  isPublished: { type: Boolean, default: true, index: true },
  variationTitle: { type: String, default: 'Color Family', trim: true },
  variations: { type: [variationSchema], default: [] },
  rating: { type: Number, default: 5.0, min: 1, max: 5 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Sort indexes: price, rating aur newest sort tez karne ke liye
productSchema.index({ isPublished: 1, price: 1 });
productSchema.index({ isPublished: 1, rating: -1, reviewCount: -1 });
productSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.models.Product || mongoose.model('Product', productSchema);

