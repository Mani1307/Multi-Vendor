const express = require('express');
const router = express.Router();
const Khata = require('../models/Khata');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');

const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};

// Create a new Khata entry
router.post('/', auth, isVendor, async (req, res) => {
  const { customerName, customerPhone, itemsTaken, totalAmount } = req.body;
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const newKhata = new Khata({
      shop: shop._id,
      customerName,
      customerPhone,
      itemsTaken,
      totalAmount
    });

    const saved = await newKhata.save();
    res.json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Get all Khata entries for the shop
router.get('/', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const entries = await Khata.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Update Khata entry (Add payment)
router.patch('/:id/pay', auth, isVendor, async (req, res) => {
  const { paymentAmount } = req.body;
  try {
    const entry = await Khata.findById(req.params.id);
    if (!entry) return res.status(404).json({ msg: 'Entry not found' });

    entry.amountPaid += Number(paymentAmount);
    entry.updatedAt = Date.now();

    if (entry.amountPaid >= entry.totalAmount) {
      entry.amountPaid = entry.totalAmount; // Cap at total amount just in case
      entry.status = 'CLEARED';
    }

    await entry.save();
    res.json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Delete Khata entry
router.delete('/:id', auth, isVendor, async (req, res) => {
  try {
    await Khata.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Entry deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
