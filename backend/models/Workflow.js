const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  name: { type: String, required: true },
  trigger: { type: String, required: true }, // e.g., 'LOW_STOCK', 'NEW_ORDER', 'PRICE_DROP'
  action: { type: String, required: true }, // e.g., 'AUTO_REORDER', 'NOTIFY_VENDOR', 'ADJUST_PRICE'
  status: { type: String, enum: ['ACTIVE', 'PAUSED'], default: 'ACTIVE' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Workflow', workflowSchema);
