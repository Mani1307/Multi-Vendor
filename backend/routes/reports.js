const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Inventory = require('../models/Inventory');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');
const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};
const ExcelJS = require('exceljs');

// Export Sales Report
router.get('/sales/export', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const bills = await Bill.find({ shop: shop._id }).sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sales Report');

    worksheet.columns = [
      { header: 'Bill ID', key: '_id', width: 25 },
      { header: 'Date', key: 'date', width: 20 },
      { header: 'Customer Name', key: 'customerName', width: 20 },
      { header: 'Customer Phone', key: 'customerPhone', width: 15 },
      { header: 'Total Amount', key: 'totalAmount', width: 15 },
      { header: 'Payment Method', key: 'paymentMethod', width: 15 }
    ];

    bills.forEach(bill => {
      worksheet.addRow({
        _id: bill._id.toString(),
        date: new Date(bill.createdAt).toLocaleDateString(),
        customerName: bill.customerName,
        customerPhone: bill.customerPhone,
        totalAmount: bill.totalAmount,
        paymentMethod: bill.paymentMethod
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + 'sales-report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Export Inventory Report
router.get('/inventory/export', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const inventory = await Inventory.find({ shop: shop._id }).populate('product');

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventory Report');

    worksheet.columns = [
      { header: 'Product ID', key: '_id', width: 25 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Current Stock', key: 'quantity', width: 15 },
      { header: 'Low Stock Threshold', key: 'lowStockThreshold', width: 20 }
    ];

    inventory.forEach(item => {
      if (item.product) {
        worksheet.addRow({
          _id: item.product._id.toString(),
          name: item.product.name,
          category: item.product.category,
          quantity: item.quantity,
          lowStockThreshold: item.lowStockThreshold
        });
      }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + 'inventory-report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
