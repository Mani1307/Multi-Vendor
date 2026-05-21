const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.post('/add', [auth, upload.single('image')], async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(400).json({ msg: 'You need to create a shop first' });

    const { name, category, price, quantity } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    if (!imageUrl) return res.status(400).json({ msg: 'Image is required' });

    const newProduct = new Product({
      shop: shop.id,
      name,
      category,
      price,
      quantity,
      image: imageUrl
    });

    const product = await newProduct.save();

    const Inventory = require('../models/Inventory');
    const StockTransaction = require('../models/StockTransaction');
    
    const inventory = new Inventory({
      product: product._id,
      shop: shop.id,
      quantity: quantity || 0
    });
    await inventory.save();

    if (quantity > 0) {
      const tx = new StockTransaction({
        product: product._id,
        shop: shop.id,
        type: 'IN',
        quantity: quantity,
        reason: 'Initial stock'
      });
      await tx.save();
    }

    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/my', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(400).json({ msg: 'Shop not found' });

    const products = await Product.find({ shop: shop.id });
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
