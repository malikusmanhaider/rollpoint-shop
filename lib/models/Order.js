import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productSlug: { type: String, default: '' },
  productName: { type: String, required: true },
  productPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  productTotal: { type: Number, required: true },
  selectedVariation: {
    name: { type: String, default: '' },
    price: { type: Number, default: null },
    image: { type: String, default: '' },
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true, index: true },
  items: { type: [orderItemSchema], default: [] },
  productId: { type: String, required: true, index: true },
  productSlug: { type: String },
  productName: { type: String, required: true },
  productPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  productTotal: { type: Number, required: true },
  shipping: { type: Number, default: 250, required: true },
  paymentMethod: { type: String, enum: ['advance', 'cod'], default: 'advance' },
  codFee: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true },
  selectedVariation: {
    name: { type: String, default: '' },
    price: { type: Number, default: null },
    image: { type: String, default: '' },
  },
  customerName: { type: String, required: true, trim: true },
  customerPhone: { type: String, required: true, trim: true },
  customerEmail: { type: String, default: '', trim: true },
  customerAddress: { type: String, required: true, trim: true },
  customerCity: { type: String, required: true, trim: true },
  customerNotes: { type: String, default: '', trim: true },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending',
    index: true,
  },
  stockRestored: { type: Boolean, default: false },
  whatsappMessage: { type: String },
  utm: {
    utm_source: { type: String, default: '' },
    utm_medium: { type: String, default: '' },
    utm_campaign: { type: String, default: '' },
    utm_term: { type: String, default: '' },
    utm_content: { type: String, default: '' },
    landingPath: { type: String, default: '' },
    referrer: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);

