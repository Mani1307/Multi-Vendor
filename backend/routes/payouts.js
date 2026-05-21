const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Payout = require('../models/Payout');
const Bill = require('../models/Bill');
const Shop = require('../models/Shop');

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
  next();
};

// Request Payout (Vendor)
router.post('/request', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  const { amount } = req.body;

  try {
    const payout = new Payout({
      vendorId: req.user.id,
      amount: Number(amount)
    });
    await payout.save();
    res.json(payout);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get My Payouts (Vendor)
router.get('/my', auth, async (req, res) => {
  try {
    const payouts = await Payout.find({ vendorId: req.user.id }).sort({ createdAt: -1 });
    res.json(payouts);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get Vendor Earnings Summary
router.get('/earnings', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const bills = await Bill.find({ shop: shop._id });
    const totalSales = bills.reduce((sum, b) => sum + b.totalAmount, 0);
    const platformCommission = totalSales * 0.10; // Fixed 10% for MVP
    const netEarnings = totalSales - platformCommission;

    const payouts = await Payout.find({ vendorId: req.user.id, status: 'COMPLETED' });
    const totalWithdrawn = payouts.reduce((sum, p) => sum + p.amount, 0);
    const pendingWithdrawals = (await Payout.find({ vendorId: req.user.id, status: { $in: ['REQUESTED', 'PROCESSING'] } })).reduce((sum, p) => sum + p.amount, 0);

    const availableBalance = netEarnings - totalWithdrawn - pendingWithdrawals;

    res.json({ totalSales, platformCommission, netEarnings, totalWithdrawn, pendingWithdrawals, availableBalance });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Admin: Get all payouts
router.get('/all', auth, isAdmin, async (req, res) => {
  try {
    const payouts = await Payout.find().populate('vendorId', 'name email').sort({ createdAt: -1 });
    res.json(payouts);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Admin: Update payout status
router.patch('/:id/status', auth, isAdmin, async (req, res) => {
  const { status, transactionId } = req.body;
  try {
    const payout = await Payout.findById(req.params.id);
    if (!payout) return res.status(404).json({ msg: 'Not found' });

    payout.status = status;
    if (transactionId) payout.transactionId = transactionId;
    await payout.save();
    
    res.json(payout);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
