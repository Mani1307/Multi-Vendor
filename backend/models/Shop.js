const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shopName: { type: String, required: true },
  address: { type: String, required: true },
  contactNumber: { type: String, required: true },
  description: { type: String },
  ownerName: { type: String, default: '' },
  pinCode: { type: String, default: '' },
  gstNo: { type: String, default: '' },
  announcement: { type: String, default: '' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  deliveryRadius: { type: Number, default: 5 }, // in km
  minOrderAmount: { type: Number, default: 0 },
  isOpen: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

shopSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Shop', shopSchema);
