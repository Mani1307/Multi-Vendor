const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Shop = require('../models/Shop');

// Search products (Text/Voice)
router.get('/products', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  
  try {
    // Basic regex search (case insensitive)
    const regex = new RegExp(q, 'i');
    const products = await Product.find({ name: regex }).populate('shop', 'shopName');
    res.json(products);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Search shops (Text/Voice)
router.get('/shops', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);

  try {
    const regex = new RegExp(q, 'i');
    const shops = await Shop.find({
      $or: [{ shopName: regex }, { description: regex }, { address: regex }]
    });
    res.json(shops);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
