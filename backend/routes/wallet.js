const express = require('express');
const router = express.Router();
const Wallet = require('../models/Wallet');
const auth = require('../middleware/auth');

// Get wallet balance
router.get('/balance', auth, async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ user: req.user.id });
    if (!wallet) {
      // Create empty wallet if it doesn't exist
      wallet = new Wallet({ user: req.user.id, balance: 0, transactions: [] });
      await wallet.save();
    }
    res.json(wallet);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Add transaction (Deposit / Spend)
router.post('/transaction', auth, async (req, res) => {
  const { type, amount, description } = req.body;
  try {
    let wallet = await Wallet.findOne({ user: req.user.id });
    if (!wallet) {
      wallet = new Wallet({ user: req.user.id, balance: 0, transactions: [] });
    }

    if (type === 'SPENT' || type === 'WITHDRAWAL') {
      if (wallet.balance < amount) return res.status(400).json({ msg: 'Insufficient balance' });
      wallet.balance -= Number(amount);
    } else {
      wallet.balance += Number(amount);
    }

    wallet.transactions.push({ type, amount: Number(amount), description });
    await wallet.save();
    
    res.json(wallet);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
