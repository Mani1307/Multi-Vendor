const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['USER', 'ASSISTANT'], required: true },
  message: { type: String, required: true },
  intent: { type: String }, // e.g., 'SEARCH', 'SUPPORT', 'ORDER_STATUS'
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Conversation', conversationSchema);
