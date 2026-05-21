const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');

const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};

// Create Coupon
router.post('/add', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const newCoupon = new Coupon({
      ...req.body,
      shop: shop._id
    });

    await newCoupon.save();
    res.json(newCoupon);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get available coupons for a customer
router.get('/available', auth, async (req, res) => {
  try {
    const now = new Date();
    // Get valid coupons
    const coupons = await Coupon.find({
      validFrom: { $lte: now },
      validTo: { $gte: now }
    }).populate('shop', 'shopName');
    
    res.json(coupons);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get shop coupons (Vendor)
router.get('/my', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const coupons = await Coupon.find({ shop: shop._id });
    res.json(coupons);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Apply Coupon (Customer)
router.post('/apply', auth, async (req, res) => {
  try {
    const { code, shopId, cartTotal } = req.body;
    
    if (!code || !shopId || !cartTotal) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }

    const coupon = await Coupon.findOne({ 
      code: code.toUpperCase(), 
      shop: shopId,
      validFrom: { $lte: new Date() },
      validTo: { $gte: new Date() }
    });

    if (!coupon) {
      return res.status(404).json({ msg: 'Invalid or expired coupon' });
    }

    if (cartTotal < coupon.minOrderAmount) {
      return res.status(400).json({ msg: `Minimum order amount of $${coupon.minOrderAmount} required` });
    }

    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
    } else {
      discountAmount = coupon.discountValue;
    }

    // Ensure discount isn't more than the total
    discountAmount = Math.min(discountAmount, cartTotal);

    res.json({
      couponId: coupon._id,
      code: coupon.code,
      discountAmount,
      newTotal: cartTotal - discountAmount
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
