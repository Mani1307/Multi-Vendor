const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const auth = require('../middleware/auth');
const isVendor = (req, res, next) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  next();
};
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

// Generate Advanced Bill
router.post('/generate-advanced', auth, isVendor, async (req, res) => {
  const { customerName, customerPhone, items, discount, tax, paymentMethod } = req.body;
  
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    let subtotal = 0;
    const processedItems = [];

    // Process items and check stock
    for (let item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      let inventory = await Inventory.findOne({ product: product._id, shop: shop._id });
      
      // Fallback for products created before Phase 3
      if (!inventory) {
        inventory = new Inventory({
          product: product._id,
          shop: shop._id,
          quantity: product.quantity || 0
        });
        await inventory.save();
      }

      if (inventory.quantity < item.quantity) {
        return res.status(400).json({ msg: `Insufficient stock for ${product.name}` });
      }

      // Deduct stock
      inventory.quantity -= item.quantity;
      await inventory.save();

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;
      
      processedItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price
      });
    }

    const discountAmount = discount || 0;
    const taxAmount = (subtotal - discountAmount) * ((tax || 0) / 100);
    const totalAmount = subtotal - discountAmount + taxAmount;

    const newBill = new Bill({
      shop: shop._id,
      customerName,
      customerPhone,
      items: processedItems,
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      totalAmount,
      paymentMethod
    });

    await newBill.save();
    res.json(newBill);

  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Get bills for a shop
router.get('/shop/sales-report', auth, isVendor, async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    const bills = await Bill.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get bill by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate('shop');
    if (!bill) return res.status(404).json({ msg: 'Bill not found' });
    res.json(bill);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Download PDF - Thermal Receipt Format
router.get('/:id/download', async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate('shop');
    if (!bill) return res.status(404).json({ msg: 'Bill not found' });

    // Calculate approximate height based on items + QR code
    const baseHeight = 450; // Increased base height to accommodate QR code
    const itemHeight = 15;
    const itemsHeight = bill.items.length * itemHeight;
    const pageHeight = baseHeight + itemsHeight;

    // 80mm thermal receipt width is approx 226 points
    const doc = new PDFDocument({ 
      margin: 15, 
      size: [226, pageHeight],
      info: { Title: `Receipt-${bill._id}` }
    });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=Receipt-${bill._id}.pdf`);
    doc.pipe(res);

    // Helper for center text
    const centerText = (text, size = 10, font = 'Helvetica') => {
      doc.font(font).fontSize(size).text(text, { align: 'center', width: 196 });
    };

    // --- Header ---
    centerText(bill.shop.shopName || 'Shop', 14, 'Helvetica-Bold');
    doc.moveDown(0.2);
    centerText(bill.shop.address || '', 8);
    
    if (bill.shop.pinCode) centerText(`PIN: ${bill.shop.pinCode}`, 8);
    if (bill.shop.gstNo) centerText(`GSTIN: ${bill.shop.gstNo}`, 8);
    if (bill.shop.ownerName) centerText(`Owner: ${bill.shop.ownerName}`, 8);
    if (bill.shop.contactNumber) centerText(`Ph: ${bill.shop.contactNumber}`, 8);
    
    doc.moveDown(0.5);
    centerText('TAX INVOICE', 10, 'Helvetica-Bold');
    doc.moveDown(0.5);

    // --- Bill Details ---
    doc.font('Helvetica').fontSize(8);
    doc.text(`Bill No: ${bill._id.toString().substring(0, 8).toUpperCase()}`);
    doc.text(`Date: ${new Date(bill.createdAt).toLocaleString()}`);
    doc.text(`Customer: ${bill.customerName}`);
    doc.text(`Mobile: ${bill.customerPhone}`);
    doc.moveDown(0.5);

    // Separator
    const separator = () => {
      doc.font('Courier').fontSize(8).text('-'.repeat(38), { align: 'center' });
    };

    separator();
    
    // --- Table Header ---
    doc.font('Helvetica-Bold').fontSize(8);
    let currentY = doc.y;
    doc.text('Item', 15, currentY, { width: 90 });
    doc.text('Qty', 105, currentY, { width: 30, align: 'center' });
    doc.text('Rate', 135, currentY, { width: 35, align: 'right' });
    doc.text('Value', 170, currentY, { width: 41, align: 'right' });
    doc.font('Helvetica');
    
    separator();

    // --- Items ---
    bill.items.forEach(item => {
      const y = doc.y;
      // Truncate long item names
      const itemName = item.name.length > 18 ? item.name.substring(0, 16) + '..' : item.name;
      doc.text(itemName, 15, y, { width: 90 });
      doc.text(item.quantity.toString(), 105, y, { width: 30, align: 'center' });
      doc.text(item.price.toFixed(2), 135, y, { width: 35, align: 'right' });
      doc.text((item.quantity * item.price).toFixed(2), 170, y, { width: 41, align: 'right' });
      doc.moveDown(0.2);
    });

    separator();

    // --- Totals ---
    doc.moveDown(0.2);
    const totalsX = 100;
    const totalsW = 70;
    const valsX = 170;
    const valsW = 41;
    
    currentY = doc.y;
    doc.text('Subtotal:', totalsX, currentY, { width: totalsW, align: 'right' });
    doc.text(bill.subtotal.toFixed(2), valsX, currentY, { width: valsW, align: 'right' });
    
    if (bill.discount > 0) {
      currentY = doc.y;
      doc.text('Discount:', totalsX, currentY, { width: totalsW, align: 'right' });
      doc.text(`-${bill.discount.toFixed(2)}`, valsX, currentY, { width: valsW, align: 'right' });
    }
    
    if (bill.tax > 0) {
      currentY = doc.y;
      doc.text('Tax Amount:', totalsX, currentY, { width: totalsW, align: 'right' });
      doc.text(bill.tax.toFixed(2), valsX, currentY, { width: valsW, align: 'right' });
    }

    separator();
    
    doc.font('Helvetica-Bold').fontSize(10);
    currentY = doc.y;
    doc.text('Total:', totalsX, currentY, { width: totalsW, align: 'right' });
    doc.text(`Rs ${bill.totalAmount.toFixed(2)}`, valsX, currentY, { width: valsW, align: 'right' });
    doc.font('Helvetica').fontSize(8);

    separator();

    // --- Footer ---
    doc.moveDown(0.5);
    doc.text(`Payment Mode: ${bill.paymentMethod || 'Cash'}`, 15);
    doc.moveDown(1);
    centerText('*** THANK YOU VISIT AGAIN ***', 9, 'Helvetica-Bold');
    doc.moveDown(0.5);
    
    // --- QR Code ---
    try {
      const shopUrl = `http://localhost:5173/shop/${bill.shop._id}`;
      const qrBuffer = await QRCode.toBuffer(shopUrl, { margin: 1, width: 80 });
      doc.image(qrBuffer, (226 - 80) / 2, doc.y, { width: 80, height: 80 });
      doc.y += 85;
      doc.moveDown(0.5);
      centerText('Scan to visit our online store!', 8, 'Helvetica');
    } catch (e) {
      console.error('Error generating QR', e);
    }

    doc.moveDown(0.5);
    centerText('This is a computer generated invoice', 6, 'Helvetica');

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
