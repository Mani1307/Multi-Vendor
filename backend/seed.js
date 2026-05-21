const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const SubscriptionPlan = require('./models/SubscriptionPlan');
const User = require('./models/User');

mongoose.connect('mongodb://127.0.0.1:27017/multivendor').then(async () => {
  console.log('MongoDB Connected for Seeding');

  try {
    // 1. Create Default Plans
    const plansCount = await SubscriptionPlan.countDocuments();
    if (plansCount === 0) {
      await SubscriptionPlan.insertMany([
        { name: 'Basic Tier', price: 0, duration: 12, features: ['List up to 50 products', 'Basic support'], commissionRate: 15 },
        { name: 'Pro Tier', price: 999, duration: 1, features: ['Unlimited products', 'Priority support', 'Featured listings'], commissionRate: 5 },
        { name: 'Enterprise Tier', price: 9999, duration: 12, features: ['Unlimited products', '0% Commission', 'Dedicated Account Manager'], commissionRate: 0 }
      ]);
      console.log('Subscription Plans Seeded!');
    } else {
      console.log('Subscription Plans already exist.');
    }

    // 2. Find first customer and make them admin (or create one)
    let adminUser = await User.findOne({ email: 'admin@localmart.com' });
    if (!adminUser) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      adminUser = new User({ name: 'Super Admin', email: 'admin@localmart.com', password: hashedPassword, role: 'admin' });
      await adminUser.save();
      console.log('Created admin@localmart.com (pass: password123)');
    } else {
      console.log('Admin user already exists.');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}).catch(err => {
  console.error(err);
  process.exit(1);
});
