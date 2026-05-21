const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  date: { type: Date, required: true },
  totalSales: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  totalCustomers: { type: Number, default: 0 },
  totalItemsSold: { type: Number, default: 0 }
});

module.exports = mongoose.model('Analytics', analyticsSchema);
