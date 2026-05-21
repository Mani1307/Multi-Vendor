const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const VendorSubscription = require('../models/VendorSubscription');

// Get all available plans
router.get('/plans', async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true });
    res.json(plans);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Subscribe to a plan (Vendor)
router.post('/subscribe', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Only vendors can subscribe' });
  const { planId } = req.body;

  try {
    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) return res.status(404).json({ msg: 'Plan not found' });

    // Deactivate existing
    await VendorSubscription.updateMany(
      { vendorId: req.user.id, status: 'ACTIVE' },
      { $set: { status: 'CANCELLED' } }
    );

    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + plan.duration);

    const newSub = new VendorSubscription({
      vendorId: req.user.id,
      planId: plan._id,
      amount: plan.price,
      endDate
    });

    await newSub.save();
    res.json(newSub);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get current vendor's subscription
router.get('/my', auth, async (req, res) => {
  try {
    const sub = await VendorSubscription.findOne({ vendorId: req.user.id, status: 'ACTIVE' }).populate('planId');
    res.json(sub);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
