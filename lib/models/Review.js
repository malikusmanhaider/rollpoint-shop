import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  productId: { type: String, required: true, index: true },
  productSlug: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, required: true, trim: true, minlength: 5 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

reviewSchema.statics.recalculateProductRating = async function (productId, productSlug) {
  const Product = mongoose.models.Product || mongoose.model('Product');
  const query = productId ? { productId, status: 'approved' } : { productSlug, status: 'approved' };
  const approvedReviews = await this.find(query).lean();
  const reviewCount = approvedReviews.length;
  let averageRating = 5.0;
  if (reviewCount > 0) {
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    averageRating = Math.round((sum / reviewCount) * 10) / 10;
  }
  const targetFilter = productId ? { id: productId } : { slug: productSlug };
  await Product.findOneAndUpdate(targetFilter, { rating: averageRating, reviewCount });
};

export default mongoose.models.Review || mongoose.model('Review', reviewSchema);

