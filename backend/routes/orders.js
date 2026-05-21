const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Shop = require('../models/Shop');
const User = require('../models/User');
const Notification = require('../models/Notification');
const smsService = require('../services/smsService');
const emailService = require('../services/emailService');
const auth = require('../middleware/auth');

// Create a new order (Customer Checkout)
router.post('/checkout', auth, async (req, res) => {
  try {
    const { shopId, items, subtotal, discount, total, couponId, shippingInfo } = req.body;

    const newOrder = new Order({
      user: req.user.id,
      shop: shopId,
      items,
      subtotal,
      discount,
      total,
      couponApplied: couponId || null,
      shippingInfo: shippingInfo || {}
    });

    await newOrder.save();

    // Get user and shop details for SMS
    const user = await User.findById(req.user.id);
    const shop = await Shop.findById(shopId);

    // Send notification to vendor
    await new Notification({
      user: null, // will be read by vendor via shop
      shop: shopId,
      type: 'NEW_ORDER',
      message: `New order ${newOrder.orderId} received! Total: ₹${total.toFixed(2)}`
    }).save();

    // Send SMS to vendor if phone number exists
    if (shop && shop.phone) {
      await smsService.sendVendorOrderNotification(shop.phone, newOrder.orderId, user.name);
    }

    // Send SMS to customer for order confirmation
    if (user && user.phone) {
      await smsService.sendOrderStatusUpdate(user.phone, newOrder.orderId, 'PENDING');
    }

    // Populate order items for email
    await newOrder.populate('items.product', 'name');

    // Send Email to customer for order confirmation
    if (user && user.email) {
      await emailService.sendOrderConfirmationEmail(user.email, newOrder, shop ? shop.shopName : 'Shop', user.name);
    }

    res.status(201).json(newOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during checkout' });
  }
});

// Get customer's orders
router.get('/my', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('shop', 'shopName')
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get vendor's shop orders
router.get('/vendor', auth, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const orders = await Order.find({ shop: shop._id })
      .populate('user', 'name email')
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Vendor updates order status
router.patch('/:orderId/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.orderId).populate('shop');
    if (!order) return res.status(404).json({ msg: 'Order not found' });

    // Verify vendor owns this shop
    if (order.shop.owner.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    order.status = status;
    await order.save();

    // Send notification to customer
    let notifMessage = '';
    switch (status) {
      case 'ACCEPTED':
        notifMessage = `Your order ${order.orderId} has been accepted by the shop!`;
        break;
      case 'PROCESSING':
        notifMessage = `Your order ${order.orderId} is now being prepared.`;
        break;
      case 'READY':
        notifMessage = `Your order ${order.orderId} is ready for pickup!`;
        break;
      case 'DELIVERED':
        notifMessage = `Your order ${order.orderId} has been delivered. Thank you!`;
        break;
      case 'CANCELLED':
        notifMessage = `Your order ${order.orderId} has been cancelled.`;
        break;
      default:
        notifMessage = `Your order ${order.orderId} status updated to ${status}.`;
    }

    await new Notification({
      user: order.user,
      shop: order.shop._id,
      type: 'ORDER_UPDATE',
      message: notifMessage
    }).save();

    // Send SMS notification to customer for status update
    const customer = await User.findById(order.user);
    if (customer && customer.phone) {
      await smsService.sendOrderStatusUpdate(customer.phone, order.orderId, status);
    }

    // Send Email notification to customer for status update
    if (customer && customer.email) {
      await emailService.sendOrderStatusUpdateEmail(customer.email, order, status, customer.name);
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Vendor updates tracking info
router.patch('/:orderId/tracking', auth, async (req, res) => {
  try {
    const { trackingNumber, courierPartner } = req.body;
    const order = await Order.findById(req.params.orderId).populate('shop');
    if (!order) return res.status(404).json({ msg: 'Order not found' });

    // Verify vendor owns this shop
    if (order.shop.owner.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    if (!order.shippingInfo) {
      order.shippingInfo = {};
    }
    
    order.shippingInfo.trackingNumber = trackingNumber;
    order.shippingInfo.courierPartner = courierPartner;
    
    // Automatically update status to PROCESSING or READY if not already
    if (order.status === 'PENDING' || order.status === 'ACCEPTED') {
      order.status = 'READY'; // Assuming if tracked, it's ready/shipped
    }

    await order.save();

    const customer = await User.findById(order.user);
    if (customer) {
      // Send tracking notifications
      if (customer.email) {
        await emailService.sendOrderTrackingEmail(customer.email, order, trackingNumber, courierPartner, customer.name);
      }
      if (customer.phone) {
        await smsService.sendOrderTrackingSMS(customer.phone, order.orderId, trackingNumber, courierPartner);
      }
      
      // Send app notification
      await new Notification({
        user: order.user,
        shop: order.shop._id,
        type: 'ORDER_UPDATE',
        message: `Tracking info added for order ${order.orderId}: ${courierPartner} - ${trackingNumber}`
      }).save();
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating tracking' });
  }
});

// Get notifications for vendor (by shop)
router.get('/notifications/vendor', auth, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const notifications = await Notification.find({ shop: shop._id, type: 'NEW_ORDER' })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get notifications for customer
router.get('/notifications/customer', auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id, type: 'ORDER_UPDATE' })
      .populate('shop', 'shopName')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark notification as read
router.patch('/notifications/:id/read', auth, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ msg: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
