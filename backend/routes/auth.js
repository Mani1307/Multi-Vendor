const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const User = require('../models/User');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // use SSL
  auth: {
    user: (process.env.EMAIL_USER || '').trim(),
    pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, '')
  }
});

// Prevent crash on background connection errors
transporter.on('error', err => {
  console.error('Nodemailer Background Error:', err.message);
});

const sendEmailWithFallback = async (mailOptions, otp, res, email) => {
  // LOG IMMEDIATELY so the user is never blocked during development
  console.log('--- [REGISTRATION OTP] ---');
  console.log(`User: ${email}`);
  console.log(`OTP: ${otp}`);
  console.log('--------------------------');

  try {
    await transporter.sendMail(mailOptions);
    console.log(`OTP sent to ${email}`);
    return res.json({ msg: 'OTP sent to email', email });
  } catch (mailErr) {
    console.error('Primary Email Service (Gmail) failed:', mailErr.message);
    
    try {
      console.log('Attempting fallback to Ethereal Email...');
      const testAccount = await nodemailer.createTestAccount();
      const testTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });

      const info = await testTransporter.sendMail(mailOptions);
      const previewUrl = nodemailer.getTestMessageUrl(info);
      
      console.log('--- DEVELOPMENT FALLBACK ---');
      console.log(`OTP for ${email}: ${otp}`);
      console.log('Preview URL: ' + previewUrl);
      console.log('---------------------------');

      return res.json({ 
        msg: 'OTP generated (Email failed, check terminal)', 
        email,
        previewUrl,
        devMode: true 
      });
    } catch (fallbackErr) {
      console.error('Fallback Email Service also failed:', fallbackErr.message);
      console.log('--- CRITICAL FALLBACK (USER ACTION REQUIRED) ---');
      console.log(`ATTENTION: OTP for ${email} is: ${otp}`);
      console.log('Please enter this OTP in the frontend to continue.');
      console.log('------------------------------------------------');
      
      return res.json({ 
        msg: 'OTP generated (Email failed, check server console)', 
        email,
        otp: process.env.NODE_ENV === 'production' ? undefined : otp, // Send OTP in response ONLY if not in production for easier testing
        devMode: true 
      });
    }
  }
};

// Diagnostic endpoint
router.get('/test-email-config', async (req, res) => {
  try {
    await transporter.verify();
    res.json({ msg: 'Email configuration is valid!' });
  } catch (err) {
    res.status(500).json({ msg: 'Email configuration failed', error: err.message });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return res.status(500).json({ msg: 'Email credentials not configured in .env file' });
  }

  try {
    let user = await User.findOne({ email });
    
    if (user && user.isVerified) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    if (user && !user.isVerified) {
      // User exists but unverified, update details and resend OTP
      user.name = name;
      user.password = hashedPassword;
      user.role = role;
      user.otp = otp;
      await user.save();
    } else {
      user = new User({ name, email, password: hashedPassword, role, otp, isVerified: false });
      await user.save();
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Account Verification OTP',
      text: `Your OTP for registration is: ${otp}`
    };

    await sendEmailWithFallback(mailOptions, otp, res, email);
  } catch (err) {
    console.error('Registration Error:', err);
    if (!res.headersSent) {
      res.status(500).json({ msg: 'Server error during registration', error: err.message });
    }
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });
    
    if (user.otp !== otp) {
      return res.status(400).json({ msg: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = undefined; // clear OTP
    await user.save();

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
      if (err) throw err;
      res.json({ token, role: user.role, name: user.name });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    if (!user.isVerified) {
       return res.status(400).json({ msg: 'Please verify your email first. Contact support if you did not receive an OTP.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
      if (err) throw err;
      res.json({ token, role: user.role, name: user.name });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  const { email } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });
    if (user.isVerified) return res.status(400).json({ msg: 'User already verified' });

    const otp = crypto.randomInt(100000, 999999).toString();
    user.otp = otp;
    await user.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'New Verification OTP',
      text: `Your new OTP for registration is: ${otp}`
    };

    await sendEmailWithFallback(mailOptions, otp, res, email);
  } catch (err) {
    console.error(err.message);
    if (!res.headersSent) {
      res.status(500).send('Server error');
    }
  }
});

module.exports = router;
