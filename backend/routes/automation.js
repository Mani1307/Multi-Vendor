const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Workflow = require('../models/Workflow');
const Shop = require('../models/Shop');

const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};

// Create a new automation workflow
router.post('/workflows', auth, isVendor, async (req, res) => {
  try {
    const { name, trigger, action } = req.body;
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const workflow = new Workflow({
      shop: shop._id,
      name,
      trigger,
      action
    });
    await workflow.save();
    res.status(201).json(workflow);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List workflows
router.get('/workflows', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const workflows = await Workflow.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.json(workflows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
