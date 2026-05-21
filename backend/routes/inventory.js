const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');
const StockTransaction = require('../models/StockTransaction');
const auth = require('../middleware/auth');
const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};
const Shop = require('../models/Shop');

// Get inventory for a shop
router.get('/shop', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });
    
    const inventory = await Inventory.find({ shop: shop._id }).populate('product');
    res.json(inventory);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Stock In
router.post('/stock-in', auth, isVendor, async (req, res) => {
  const { productId, quantity, reason } = req.body;
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    let inventory = await Inventory.findOne({ product: productId, shop: shop._id });
    if (!inventory) {
       inventory = new Inventory({ product: productId, shop: shop._id, quantity: 0 });
    }
    inventory.quantity += Number(quantity);
    await inventory.save();

    const tx = new StockTransaction({ product: productId, shop: shop._id, type: 'IN', quantity: Number(quantity), reason });
    await tx.save();

    res.json(inventory);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Stock Out
router.post('/stock-out', auth, isVendor, async (req, res) => {
  const { productId, quantity, reason } = req.body;
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    let inventory = await Inventory.findOne({ product: productId, shop: shop._id });
    if (!inventory || inventory.quantity < quantity) {
       return res.status(400).json({ msg: 'Insufficient stock' });
    }
    
    inventory.quantity -= Number(quantity);
    await inventory.save();

    const tx = new StockTransaction({ product: productId, shop: shop._id, type: 'OUT', quantity: Number(quantity), reason });
    await tx.save();

    res.json(inventory);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Low Stock Items
router.get('/low-stock', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });
    
    const inventory = await Inventory.find({ shop: shop._id }).populate('product');
    const lowStock = inventory.filter(item => item.quantity <= item.lowStockThreshold);
    res.json(lowStock);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Update low stock threshold
router.patch('/update', auth, isVendor, async (req, res) => {
  const { inventoryId, lowStockThreshold } = req.body;
  try {
    const inventory = await Inventory.findByIdAndUpdate(inventoryId, { lowStockThreshold }, { returnDocument: 'after' });
    res.json(inventory);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
