const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  couponApplied: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'PROCESSING', 'READY', 'DELIVERED', 'CANCELLED'], default: 'PENDING' },
  paymentStatus: { type: String, enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'], default: 'PENDING' },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  shippingInfo: {
    name: { type: String },
    address: { type: String },
    phone: { type: String },
    trackingNumber: { type: String },
    courierPartner: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
});

// Auto-generate orderId before saving
orderSchema.pre('save', async function() {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderId = 'ORD-' + String(count + 1001).padStart(6, '0');
  }
});

module.exports = mongoose.model('Order', orderSchema);
