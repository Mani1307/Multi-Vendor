# Razorpay Payment Integration Setup Guide

## Overview
This guide walks you through setting up Razorpay payment integration for your multi-vendor marketplace website.

## Prerequisites
- Node.js and npm installed
- MongoDB database running
- Razorpay account (test mode for development)

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install razorpay
```

### 2. Environment Variables
Update your `.env` file with Razorpay credentials:

```env
# Razorpay Payment Gateway
RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret_here
```

**To get Razorpay credentials:**
1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Go to Settings → API Keys
3. Generate test keys for development
4. For production, generate live keys

### 3. Database Models
The following models have been created/updated:

#### Payment Model (`models/Payment.js`)
- Stores payment records with Razorpay details
- Tracks payment status and timestamps

#### Order Model Updates (`models/Order.js`)
- Added `paymentStatus` field
- Added `paymentId` reference
- Added `shippingInfo` object

### 4. API Endpoints
New payment routes added (`routes/payment.js`):

- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment (manual)
- `POST /api/payment/webhook` - Handle Razorpay webhooks
- `GET /api/payment/status/:orderId` - Get payment status
- `GET /api/payment/key-id` - Get public key for frontend

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install razorpay
```

### 2. Razorpay Script
Added to `index.html`:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

### 3. Cart Component Updates
Updated `src/pages/customer/Cart.jsx` with:
- Razorpay integration
- Payment flow handling
- Error handling
- Loading states

## Payment Flow

### 1. Customer Checkout Process
1. Customer adds items to cart
2. Proceeds to shipping information
3. Reviews order and clicks "Pay"
4. Razorpay checkout modal opens
5. Customer completes payment
6. Payment is verified
7. Order is confirmed

### 2. Backend Process
1. Create order in database
2. Create Razorpay order
3. Open Razorpay checkout
4. Handle payment success/failure
5. Update order status
6. Send notifications

## Testing

### 1. Test Mode Setup
Use Razorpay test keys for development:
- Test card numbers available in Razorpay dashboard
- No real money transactions
- Full payment flow testing

### 2. Test Cards
Use these test cards for testing:
- **Success**: 4111 1111 1111 1111
- **Failure**: 4111 1111 1111 1112
- Any future expiry date
- Any random CVV
- Any random name

### 3. Testing Steps
1. Start backend server: `cd backend && npm start`
2. Start frontend server: `cd frontend && npm run dev`
3. Add products to cart
4. Complete checkout process
5. Use test card details
6. Verify payment success

## Webhook Setup (Production)

### 1. Configure Webhook URL
In Razorpay dashboard:
1. Go to Settings → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/payment/webhook`
3. Select events: `payment.captured`, `payment.failed`
4. Add webhook secret to `.env`

### 2. Webhook Events
- `payment.captured` - Payment successful
- `payment.failed` - Payment failed

## Security Checklist

### ✅ Implemented
- Environment variables for secrets
- Payment signature verification
- Order amount validation
- HTTPS required for production

### ⚠️ Important Notes
- Never expose `RAZORPAY_KEY_SECRET` in frontend
- Always verify payments via webhook (recommended)
- Use HTTPS in production
- Validate order amounts on backend

## Production Deployment

### 1. Switch to Live Mode
1. Generate live keys in Razorpay dashboard
2. Update `.env` with live credentials
3. Configure webhook URL with HTTPS
4. Test with small amounts first

### 2. Webhook URL Requirements
- Must be publicly accessible
- Must use HTTPS
- Must respond within 10 seconds
- Must return `{ received: true }` on success

## Troubleshooting

### Common Issues
1. **"Payment system not ready"** - Check Razorpay key loading
2. **Invalid signature** - Verify webhook secret
3. **Order not found** - Check database connections
4. **Webhook failures** - Check URL accessibility

### Debug Mode
Enable console logging for debugging:
```javascript
console.log('Payment error:', error);
```

## Features Implemented

### ✅ Core Features
- [x] Razorpay order creation
- [x] Payment verification
- [x] Order status updates
- [x] Webhook handling
- [x] Error handling
- [x] Loading states

### ✅ Security Features
- [x] Signature verification
- [x] Environment variables
- [x] Amount validation
- [x] User authentication

### ✅ UI Features
- [x] Payment modal
- [x] Loading indicators
- [x] Error messages
- [x] Success confirmation

## Next Steps

1. **Testing**: Thoroughly test with test cards
2. **Webhooks**: Set up webhooks for production
3. **Monitoring**: Add payment monitoring
4. **Refunds**: Implement refund functionality
5. **Analytics**: Add payment analytics

## Support

For Razorpay-specific issues:
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Support](https://razorpay.com/support/)

For implementation issues:
- Check console logs for errors
- Verify environment variables
- Test API endpoints individually
