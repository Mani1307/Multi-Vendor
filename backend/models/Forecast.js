const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  forecastDate: { type: Date, required: true },
  predictedDemand: { type: Number, required: true },
  confidence: { type: Number, required: true }, // e.g., 0.95
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Forecast', forecastSchema);
