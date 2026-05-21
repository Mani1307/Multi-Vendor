const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const Bill = require('../models/Bill');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');
const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};

router.get('/dashboard', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // Aggregate today's stats from Bills
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const billsToday = await Bill.find({
      shop: shop._id,
      createdAt: { $gte: today }
    });

    const totalSalesToday = billsToday.reduce((sum, bill) => sum + bill.totalAmount, 0);
    const totalOrdersToday = billsToday.length;

    // Aggregate lifetime stats
    const allBills = await Bill.find({ shop: shop._id });
    const lifetimeSales = allBills.reduce((sum, bill) => sum + bill.totalAmount, 0);
    const lifetimeOrders = allBills.length;
    
    // Unique customers (by phone)
    const uniqueCustomers = new Set(allBills.map(b => b.customerPhone)).size;

    res.json({
      today: { sales: totalSalesToday, orders: totalOrdersToday },
      lifetime: { sales: lifetimeSales, orders: lifetimeOrders, customers: uniqueCustomers }
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

router.get('/sales', auth, isVendor, async (req, res) => {
  const { period } = req.query; // daily, weekly, monthly
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // A simplified daily sales aggregation for the last 7 days
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const bills = await Bill.find({
      shop: shop._id,
      createdAt: { $gte: last7Days }
    });

    const salesByDate = {};
    bills.forEach(bill => {
      const dateKey = bill.createdAt.toISOString().split('T')[0];
      salesByDate[dateKey] = (salesByDate[dateKey] || 0) + bill.totalAmount;
    });

    const chartData = Object.keys(salesByDate).map(date => ({
      date,
      sales: salesByDate[date]
    })).sort((a,b) => a.date.localeCompare(b.date));

    res.json(chartData);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

router.get('/top-products', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // Aggregate items from all bills
    const bills = await Bill.find({ shop: shop._id });
    const productSales = {};
    
    bills.forEach(bill => {
      bill.items.forEach(item => {
        const nameKey = item.name || 'Unknown Product';
        if (!productSales[nameKey]) {
          productSales[nameKey] = { name: nameKey, quantity: 0, revenue: 0 };
        }
        productSales[nameKey].quantity += item.quantity;
        productSales[nameKey].revenue += (item.price * item.quantity);
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.json(topProducts);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
