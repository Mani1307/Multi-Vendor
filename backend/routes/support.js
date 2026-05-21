const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const SupportTicket = require('../models/SupportTicket');

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Access denied' });
  next();
};

// Create Ticket
router.post('/create', auth, async (req, res) => {
  const { type, subject, message } = req.body;
  try {
    const ticket = new SupportTicket({
      userId: req.user.id,
      type,
      subject,
      message
    });
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get My Tickets
router.get('/my', auth, async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Admin: Get all tickets
router.get('/all', auth, isAdmin, async (req, res) => {
  try {
    const tickets = await SupportTicket.find().populate('userId', 'name email role').sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Admin: Update ticket status
router.patch('/:id/status', auth, isAdmin, async (req, res) => {
  const { status } = req.body;
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
    res.json(ticket);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
