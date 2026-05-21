const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Recommendation = require('../models/Recommendation');
const Forecast = require('../models/Forecast');
const Conversation = require('../models/Conversation');
const Alert = require('../models/Alert');
const Shop = require('../models/Shop');
const Product = require('../models/Product');

// Get personalized recommendations (Mocked AI feed)
router.get('/recommendations', async (req, res) => {
  try {
    // In a real scenario, this would query a Python microservice
    // For MVP, we randomly select products to simulate AI recommendations
    const products = await Product.find().limit(10).populate('shop', 'shopName');
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI Chatbot interaction
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    // Mock AI response logic
    let reply = "I'm a simulated AI assistant. I can help you find products or manage your shop.";
    if (message.toLowerCase().includes('price')) {
      reply = "It looks like you're asking about pricing. You can check the latest deals on our home page.";
    } else if (message.toLowerCase().includes('order')) {
      reply = "You can track your predictive ETA in the Orders tab.";
    }

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Demand forecast for a shop
router.get('/forecast/demand', auth, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // Mock demand forecast data
    const forecast = [];
    for (let i = 1; i <= 7; i++) {
      let d = new Date();
      d.setDate(d.getDate() + i);
      forecast.push({
        date: d.toISOString().split('T')[0],
        demand: Math.floor(Math.random() * 50) + 10
      });
    }

    res.json(forecast);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Alerts & Anomalies
router.get('/alerts', auth, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    let alerts = await Alert.find({ shop: shop._id }).sort({ createdAt: -1 });
    
    if (alerts.length === 0) {
      // Seed some mock alerts for demonstration
      const newAlert = new Alert({
        shop: shop._id,
        type: 'LOW_STOCK_PREDICTION',
        message: 'AI predicts "Rice" will run out in 2 days based on current trends.',
        severity: 'HIGH'
      });
      await newAlert.save();
      alerts = [newAlert];
    }
    
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
