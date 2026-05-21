const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Order', 
    required: true 
  },
  razorpayOrderId: { 
    type: String, 
    required: true 
  },
  razorpayPaymentId: { 
    type: String, 
    required: false 
  },
  razorpaySignature: { 
    type: String, 
    required: false 
  },
  amount: { 
    type: Number, 
    required: true 
  },
  currency: { 
    type: String, 
    default: 'INR' 
  },
  status: { 
    type: String, 
    enum: ['CREATED', 'CAPTURED', 'FAILED', 'REFUNDED'], 
    default: 'CREATED' 
  },
  paymentMethod: {
    type: String,
    default: 'razorpay'
  },
  paidAt: { 
    type: Date 
  }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
