const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Shop = require('../models/Shop');
const Bill = require('../models/Bill');
const Payout = require('../models/Payout');

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied. Admins only.' });
  next();
};

// Platform Analytics
router.get('/analytics', auth, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalVendors = await User.countDocuments({ role: 'vendor' });
    const totalShops = await Shop.countDocuments();
    
    const bills = await Bill.find();
    const totalSales = bills.reduce((sum, b) => sum + b.totalAmount, 0);

    // Assume 10% platform commission overall for simplicity in this MVP view
    const platformRevenue = totalSales * 0.10;

    res.json({ totalUsers, totalVendors, totalShops, totalSales, platformRevenue });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// List Vendors
router.get('/vendors', auth, isAdmin, async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' }).select('-password');
    res.json(vendors);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Promote user to admin (Secret route for initial setup)
router.post('/promote', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: 'User not found' });
    user.role = 'admin';
    await user.save();
    res.json({ msg: `${email} promoted to admin.` });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Seed admin and plans
router.post('/seed', async (req, res) => {
  try {
    const SubscriptionPlan = require('../models/SubscriptionPlan');
    const plansCount = await SubscriptionPlan.countDocuments();
    if (plansCount === 0) {
      await SubscriptionPlan.insertMany([
        { name: 'Basic Tier', price: 0, duration: 12, features: ['List up to 50 products', 'Basic support'], commissionRate: 15 },
        { name: 'Pro Tier', price: 999, duration: 1, features: ['Unlimited products', 'Priority support', 'Featured listings'], commissionRate: 5 },
        { name: 'Enterprise Tier', price: 9999, duration: 12, features: ['Unlimited products', '0% Commission', 'Dedicated Account Manager'], commissionRate: 0 }
      ]);
    }

    let adminUser = await User.findOne({ email: 'admin@localmart.com' });
    if (!adminUser) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      adminUser = new User({ name: 'Super Admin', email: 'admin@localmart.com', password: hashedPassword, role: 'admin' });
      await adminUser.save();
    }
    
    res.json({ msg: 'Seed successful' });
  } catch (err) {
    res.status(500).json({ msg: 'Seed failed', error: err.message });
  }
});

module.exports = router;
