const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');

// Add a review
router.post('/add', auth, async (req, res) => {
  const { shopId, rating, comment } = req.body;

  try {
    const shop = await Shop.findById(shopId);
    if (!shop) return res.status(404).json({ msg: 'Shop not found' });

    // Check if user already reviewed
    const existingReview = await Review.findOne({ shop: shopId, user: req.user.id });
    if (existingReview) {
      return res.status(400).json({ msg: 'You have already reviewed this shop' });
    }

    const review = new Review({
      shop: shopId,
      user: req.user.id,
      rating,
      comment
    });

    await review.save();

    // Update shop ratings
    shop.totalReviews += 1;
    // Calculate new average rating
    const allReviews = await Review.find({ shop: shopId });
    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    shop.rating = totalRating / shop.totalReviews;

    await shop.save();

    res.json(review);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Get reviews for a shop
router.get('/shop/:shopId', async (req, res) => {
  try {
    const reviews = await Review.find({ shop: req.params.shopId }).populate('user', 'name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
