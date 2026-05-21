const mongoose = require('mongoose');

const aiModelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true }, // e.g., 'RECOMMENDATION', 'FORECAST', 'NLP'
  version: { type: String, required: true },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'TRAINING'], default: 'ACTIVE' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AIModel', aiModelSchema);
