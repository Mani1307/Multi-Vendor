const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  method: { type: String, default: 'BANK_TRANSFER' },
  status: { type: String, enum: ['REQUESTED', 'PROCESSING', 'COMPLETED', 'REJECTED'], default: 'REQUESTED' },
  transactionId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payout', payoutSchema);
