const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  score: { type: Number, required: true }, // Confidence score
  status: { type: String, enum: ['GENERATED', 'CLICKED', 'PURCHASED'], default: 'GENERATED' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recommendation', recommendationSchema);
