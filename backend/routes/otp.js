const express = require('express');
const router = express.Router();
const User = require('../models/User');
const smsService = require('../services/smsService');
const auth = require('../middleware/auth');

// Generate and send OTP using Twilio Verify
router.post('/send', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Find or create user by phone number
    let user = await User.findOne({ phone: phoneNumber });
    
    if (!user) {
      // Create temporary user record for OTP verification
      user = new User({
        phone: phoneNumber,
        isVerified: false
      });
      await user.save();
    }

    // Send OTP via Twilio Verify
    const smsResult = await smsService.sendOTP(phoneNumber);
    
    if (smsResult.success) {
      res.json({
        success: true,
        message: 'OTP sent successfully',
        messageId: smsResult.messageId
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Failed to send OTP',
        details: smsResult.error 
      });
    }
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP using Twilio Verify
router.post('/verify', async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP are required' });
    }

    const user = await User.findOne({ phone: phoneNumber });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify OTP via Twilio Verify
    const verifyResult = await smsService.verifyOTP(phoneNumber, otp);
    
    if (verifyResult.success) {
      // Mark user as verified
      user.isVerified = true;
      await user.save();

      // Send welcome message
      await smsService.sendWelcomeMessage(phoneNumber, user.name || 'Customer');

      res.json({
        success: true,
        message: 'OTP verified successfully',
        userId: user._id
      });
    } else {
      res.status(400).json({ 
        error: 'Invalid or expired OTP',
        status: verifyResult.status 
      });
    }
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

// Resend OTP using Twilio Verify
router.post('/resend', async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const user = await User.findOne({ phone: phoneNumber });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Resend OTP via Twilio Verify
    const smsResult = await smsService.sendOTP(phoneNumber);
    
    if (smsResult.success) {
      res.json({
        success: true,
        message: 'OTP resent successfully',
        messageId: smsResult.messageId
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: 'Failed to resend OTP',
        details: smsResult.error 
      });
    }
  } catch (error) {
    console.error('Error resending OTP:', error);
    res.status(500).json({ error: 'Failed to resend OTP' });
  }
});

module.exports = router;
