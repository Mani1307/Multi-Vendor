const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

router.post('/create', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  
  const { shopName, address, contactNumber, description } = req.body;
  try {
    const existingShop = await Shop.findOne({ owner: req.user.id });
    if (existingShop) return res.status(400).json({ msg: 'Vendor already has a shop' });

    const newShop = new Shop({ owner: req.user.id, shopName, address, contactNumber, description });
    const shop = await newShop.save();
    res.json(shop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/my', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });
    res.json(shop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/', async (req, res) => {
  try {
    const shops = await Shop.find().populate('owner', 'name email');
    res.json(shops);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/nearby', async (req, res) => {
  const { lat, lng, radius } = req.query; // radius in km
  if (!lat || !lng) return res.status(400).json({ msg: 'Latitude and Longitude required' });
  
  try {
    const shops = await Shop.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: (Number(radius) || 5) * 1000 // meters
        }
      },
      isOpen: true
    }).populate('owner', 'name');
    res.json(shops);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/:id', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('owner', 'name email');
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });
    res.json(shop);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/:id/products', async (req, res) => {
  try {
    const products = await Product.find({ shop: req.params.id });
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.patch('/update-location', auth, async (req, res) => {
  if (req.user.role !== 'vendor') return res.status(403).json({ msg: 'Access denied' });
  const { lat, lng, deliveryRadius, isOpen, ownerName, pinCode, gstNo, announcement } = req.body;

  try {
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    if (lat && lng) {
      shop.location = { type: 'Point', coordinates: [Number(lng), Number(lat)] };
    }
    if (deliveryRadius !== undefined) shop.deliveryRadius = Number(deliveryRadius);
    if (isOpen !== undefined) shop.isOpen = Boolean(isOpen);
    if (ownerName !== undefined) shop.ownerName = ownerName;
    if (pinCode !== undefined) shop.pinCode = pinCode;
    if (gstNo !== undefined) shop.gstNo = gstNo;
    if (announcement !== undefined) shop.announcement = announcement;

    await shop.save();
    res.json(shop);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/:id/qr-poster', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // Generate high-res QR code
    const shopUrl = `http://localhost:5173/shop/${shop._id}`;
    const qrBuffer = await QRCode.toBuffer(shopUrl, { margin: 2, width: 400 });

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=Shop-QR-Poster-${shop.shopName}.pdf`);
    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#F3F4F6');
    doc.rect(40, 40, doc.page.width - 80, doc.page.height - 80).fill('#FFFFFF');

    doc.fillColor('#4F46E5').fontSize(36).font('Helvetica-Bold')
       .text(shop.shopName, { align: 'center', underline: true });
    
    doc.moveDown(1);
    doc.fillColor('#1F2937').fontSize(20).font('Helvetica')
       .text('Scan the QR code to order from our online store!', { align: 'center' });
    
    doc.moveDown(2);
    // Draw QR code
    doc.image(qrBuffer, (doc.page.width - 400) / 2, doc.y, { width: 400, height: 400 });

    doc.y += 420;
    doc.fontSize(14).fillColor('#6B7280')
       .text('Skip the line & order directly from your phone.', { align: 'center' });
       
    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
