const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const User = require('../models/User');
const smsService = require('../services/smsService');
const auth = require('../middleware/auth');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Razorpay Order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, order_id } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects amount in paise and MUST be an integer
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1,
      notes: {
        order_id: order_id
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Create payment record
    const payment = new Payment({
      orderId: order_id,
      razorpayOrderId: razorpayOrder.id,
      amount: amount,
      currency: currency,
      status: 'CREATED'
    });

    await payment.save();

    // Update order with payment reference
    await Order.findByIdAndUpdate(order_id, { paymentId: payment._id });

    res.json({
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

// Verify Payment (Manual verification - not recommended for production)
router.post('/verify', auth, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_id
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment details' });
    }

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    // Find the payment record
    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Update payment record
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = 'CAPTURED';
    payment.paidAt = new Date();
    await payment.save();

    // Update order status
    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'PAID';
      order.paymentId = payment._id;
      await order.save();

      // Send SMS notification for payment confirmation
      const user = await User.findById(order.user);
      if (user && user.phone) {
        await smsService.sendPaymentConfirmation(user.phone, order.orderId, payment.amount);
      }

      // Send Email notification for payment success
      if (user && user.email) {
        const emailService = require('../services/emailService');
        const Shop = require('../models/Shop');
        await order.populate('items.product', 'name');
        const shop = await Shop.findById(order.shop);
        await emailService.sendPaymentSuccessEmail(user.email, order, shop ? shop.shopName : 'Shop', user.name);
      }
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      paymentId: payment._id
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
});

// Webhook for Razorpay events (Recommended for production)
router.post('/webhook', async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!signature) {
      return res.status(400).json({ received: false });
    }

    // Verify webhook signature
    const body = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.error('Invalid webhook signature');
      return res.status(400).json({ received: false });
    }

    const event = req.body;

    // Handle payment.captured event
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;
      const orderId = paymentEntity.notes?.order_id;

      if (orderId) {
        // Find and update payment record
        const payment = await Payment.findOne({ 
          razorpayOrderId: paymentEntity.order_id 
        });

        if (payment) {
          payment.razorpayPaymentId = paymentEntity.id;
          payment.status = 'CAPTURED';
          payment.paidAt = new Date(paymentEntity.created_at * 1000);
          await payment.save();

          // Update order status
          const order = await Order.findById(payment.orderId);
          if (order) {
            order.paymentStatus = 'PAID';
            order.paymentId = payment._id;
            await order.save();

            // Send Email notification for payment success via webhook
            const User = require('../models/User');
            const user = await User.findById(order.user);
            if (user && user.email) {
              const emailService = require('../services/emailService');
              const Shop = require('../models/Shop');
              await order.populate('items.product', 'name');
              const shop = await Shop.findById(order.shop);
              await emailService.sendPaymentSuccessEmail(user.email, order, shop ? shop.shopName : 'Shop', user.name);
            }
          }
        }
      }
    }

    // Handle payment.failed event
    if (event.event === 'payment.failed') {
      const paymentEntity = event.payload.payment.entity;
      
      const payment = await Payment.findOne({ 
        razorpayOrderId: paymentEntity.order_id 
      });

      if (payment) {
        payment.status = 'FAILED';
        await payment.save();

        // Update order status
        const order = await Order.findById(payment.orderId);
        if (order) {
          order.paymentStatus = 'FAILED';
          await order.save();
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ received: false });
  }
});

// Get payment status
router.get('/status/:orderId', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('paymentId');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Verify user owns this order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json({
      orderId: order._id,
      paymentStatus: order.paymentStatus,
      paymentId: order.paymentId
    });
  } catch (error) {
    console.error('Error getting payment status:', error);
    res.status(500).json({ error: 'Failed to get payment status' });
  }
});

// Get Razorpay Key ID (for frontend)
router.get('/key-id', (req, res) => {
  res.json({ keyId: process.env.RAZORPAY_KEY_ID });
});

module.exports = router;
