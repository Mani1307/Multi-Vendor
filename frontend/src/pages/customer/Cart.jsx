import React, { useContext, useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Trash2,
  Plus,
  Minus,
  Tag,
  ShoppingBag,
  ArrowLeft,
  CheckCircle,
  XCircle,
  CreditCard,
  MapPin,
  Loader2
} from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';

// --- Helper UI components ----------------------------------------------------
const Input = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
    />
  </div>
);

// ---------------------------------------------------------------------------
const Cart = () => {
  // ----- Context & navigation ------------------------------------------------
  const {
    cart,
    cartShopId,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartItemCount
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // ----- Local UI state ------------------------------------------------------
  const [step, setStep] = useState(1); // 1: Cart, 2: Shipping, 3: Review, 4: Success
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderData, setPlacedOrderData] = useState(null);
  const [razorpayKey, setRazorpayKey] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    address: '',
    phone: ''
  });
  const [shippingError, setShippingError] = useState('');

  // Load Razorpay key
  useEffect(() => {
    const loadRazorpayKey = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/payment/key-id');
        setRazorpayKey(response.data.keyId);
      } catch (error) {
        console.error('Failed to load Razorpay key:', error);
      }
    };
    loadRazorpayKey();
  }, []);

  // ----- Coupon handlers ------------------------------------------------------
  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    setCouponResult(null);
    try {
      const res = await axios.post('http://localhost:5000/api/coupons/apply', {
        code: couponCode.trim(),
        shopId: cartShopId,
        cartTotal
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setCouponResult(res.data);
    } catch (err) {
      setCouponError(err.response?.data?.msg || 'Could not apply coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCouponResult(null);
    setCouponCode('');
    setCouponError('');
  };

  // ----- Shipping validation -------------------------------------------------
  const validateShipping = () => {
    const { name, address, phone } = shippingInfo;
    if (!name.trim() || !address.trim() || !phone.trim()) {
      setShippingError('All fields are required');
      return false;
    }
    setShippingError('');
    return true;
  };

  // ----- Payment handlers ------------------------------------------------------
  const createOrder = async () => {
    try {
      const orderItems = cart.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.price
      }));

      const orderData = {
        shopId: cartShopId,
        items: orderItems,
        subtotal: cartTotal,
        discount: couponResult ? couponResult.discountAmount : 0,
        total: couponResult ? couponResult.newTotal : cartTotal,
        couponId: couponResult ? couponResult.couponId : null,
        shippingInfo
      };

      const response = await axios.post('http://localhost:5000/api/orders/checkout', orderData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const initiatePayment = async (orderData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/payment/create-order', {
        amount: orderData.total,
        currency: 'INR',
        receipt: orderData.orderId,
        order_id: orderData._id
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const verifyPayment = async (paymentData) => {
    try {
      const response = await axios.post('http://localhost:5000/api/payment/verify', paymentData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const openRazorpayCheckout = (razorpayOrder, orderData) => {
    return new Promise((resolve, reject) => {
      const options = {
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Multi-Vendor Marketplace',
        description: `Order ${orderData.orderId}`,
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            const paymentData = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderData._id
            };

            const verificationResult = await verifyPayment(paymentData);
            
            if (verificationResult.success) {
              setPlacedOrderData(orderData);
              setOrderPlaced(true);
              clearCart();
              resolve(verificationResult);
            } else {
              reject(new Error('Payment verification failed'));
            }
          } catch (error) {
            reject(error);
          }
        },
        prefill: {
          name: shippingInfo.name,
          email: user.email,
          contact: shippingInfo.phone
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: function () {
            reject(new Error('Payment cancelled by user'));
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  };

  // ----- Checkout (final step) ------------------------------------------------
  const handleCheckout = async () => {
    if (!razorpayKey) {
      alert('Payment system is not ready. Please try again.');
      return;
    }

    setPaymentProcessing(true);
    
    try {
      // Step 1: Create order
      const orderData = await createOrder();
      
      // Step 2: Create Razorpay order
      const razorpayOrder = await initiatePayment(orderData);
      
      // Step 3: Open Razorpay checkout
      await openRazorpayCheckout(razorpayOrder, orderData);
      
    } catch (error) {
      console.error('Payment error:', error);
      let errorMsg = 'Payment failed. Please try again.';
      
      if (error.response) {
        if (error.response.status === 401) {
          errorMsg = 'Your session has expired or you are not authorized. Please log out and log back in.';
        } else {
          errorMsg = error.response.data?.msg || error.response.data?.error || error.message;
        }
      } else {
        errorMsg = error.message;
      }
      
      alert(errorMsg);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const finalTotal = couponResult ? couponResult.newTotal : cartTotal;

  // ----- Render helpers -------------------------------------------------------
  const renderCartItems = () => (
    <div className="space-y-4 mb-8">
      {cart.map(item => (
        <div
          key={item.product._id}
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4"
        >
          <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
            {item.product.image ? (
              <img
                src={`http://localhost:5000${item.product.image}`}
                alt={item.product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                No img
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 truncate">
              {item.product.name}
            </h3>
            <p className="text-sm text-gray-500">{item.product.category}</p>
            <p className="font-extrabold text-indigo-600 mt-1">₹{item.price}</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-50 rounded-lg border border-gray-200">
              <button
                onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                className="p-1.5 text-gray-600 hover:text-indigo-600 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                className="p-1.5 text-gray-600 hover:text-indigo-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => removeFromCart(item.product._id)}
              className="text-red-400 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderCouponSection = () => (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
      <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
        <Tag className="w-5 h-5 text-indigo-600" /> Apply Coupon
      </h3>
      {couponResult ? (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl p-3">
          <div>
            <p className="font-bold text-green-800 text-sm">"{couponResult.code}" applied!</p>
            <p className="text-green-600 text-xs">You save ₹{couponResult.discountAmount.toFixed(2)}</p>
          </div>
          <button onClick={removeCoupon} className="text-red-500 hover:text-red-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={e => setCouponCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
          />
          <button
            onClick={applyCoupon}
            disabled={couponLoading || !couponCode.trim()}
            className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-xl text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {couponLoading ? '...' : 'Apply'}
          </button>
        </div>
      )}
      {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
    </div>
  );

  const renderOrderSummary = () => (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
      <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
      <div className="space-y-3">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal ({cartItemCount} items)</span>
          <span>₹{cartTotal.toFixed(2)}</span>
        </div>
        {couponResult && (
          <div className="flex justify-between text-sm text-green-600 font-medium">
            <span>Coupon Discount ({couponResult.code})</span>
            <span>- ₹{couponResult.discountAmount.toFixed(2)}</span>
          </div>
        )}
        <div className="border-t border-gray-100 pt-3 flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>₹{finalTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );

  const renderShippingForm = () => (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <MapPin className="w-5 h-5 text-indigo-600" /> Shipping Details
      </h3>
      <Input
        label="Full Name"
        value={shippingInfo.name}
        onChange={e => setShippingInfo({ ...shippingInfo, name: e.target.value })}
        placeholder="John Doe"
      />
      <Input
        label="Address"
        value={shippingInfo.address}
        onChange={e => setShippingInfo({ ...shippingInfo, address: e.target.value })}
        placeholder="123 Main St, City, Country"
      />
      <Input
        label="Phone Number"
        value={shippingInfo.phone}
        onChange={e => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
        placeholder="+91 9876543210"
      />
      {shippingError && <p className="text-red-500 text-sm mb-2">{shippingError}</p>}
      <div className="flex justify-between mt-4">
        <button
          onClick={() => setStep(1)}
          className="px-6 py-2 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 transition"
        >
          Back to Cart
        </button>
        <button
          onClick={() => {
            if (validateShipping()) setStep(3);
          }}
          className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
        >
          Continue to Review
        </button>
      </div>
    </div>
  );

  const renderReviewAndPay = () => (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <CreditCard className="w-5 h-5 text-indigo-600" /> Review & Pay
      </h3>
      {/* Summary */}
      {renderOrderSummary()}
      <div className="mt-4">
        <button
          onClick={() => setStep(2)}
          className="px-4 py-2 mr-2 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 transition"
        >
          Edit Shipping
        </button>
        <button
          onClick={handleCheckout}
          disabled={paymentProcessing}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {paymentProcessing ? (
            <div className="flex items-center">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...
            </div>
          ) : (
            `Pay • ₹${finalTotal.toFixed(2)}`
          )}
        </button>
      </div>
    </div>
  );
  const renderSuccess = () => (
    <div className="max-w-md mx-auto text-center py-20">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-green-600" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
      <p className="text-indigo-600 font-bold text-lg mb-3">
        ID: {placedOrderData?.orderId}
      </p>
      <p className="text-gray-500 mb-8">
        Your order has been placed successfully. The vendor will be notified and will start processing it shortly!
      </p>
      <div className="flex flex-col gap-3">
        <button
          onClick={() => navigate('/my-orders')}
          className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
        >
          Track My Order
        </button>
        <button
          onClick={() => navigate('/')}
          className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-xl border border-indigo-200 hover:bg-indigo-50 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // Main render based on step
  // ---------------------------------------------------------------------------
  if (orderPlaced) return renderSuccess();

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Your cart is empty</h1>
        <p className="text-gray-500 mb-8">Browse shops and add products to get started.</p>
        <button
          onClick={() => navigate('/')}
          className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
        >
          Browse Shops
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-10 bg-gradient-to-br from-indigo-50 via-white to-indigo-100 min-h-screen p-6 rounded-xl shadow-lg">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 text-gray-700"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-sm text-gray-500">
            {cartItemCount} item{cartItemCount !== 1 ? 's' : ''} in your cart
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex justify-between mb-6 text-sm font-medium">
        <div className={`flex-1 text-center ${step === 1 ? 'text-indigo-600' : 'text-gray-400'}`}>
          Cart
        </div>
        <div className={`flex-1 text-center ${step === 2 ? 'text-indigo-600' : 'text-gray-400'}`}>
          Shipping
        </div>
        <div className={`flex-1 text-center ${step === 3 ? 'text-indigo-600' : 'text-gray-400'}`}>
          Review
        </div>
        <div className={`flex-1 text-center ${step === 4 ? 'text-indigo-600' : 'text-gray-400'}`}>
          Confirmation
        </div>
      </div>

      {step === 1 && (
        <>
          {renderCartItems()}
          {renderCouponSection()}
          {renderOrderSummary()}
          <button
            onClick={() => setStep(2)}
            className="w-full py-4 bg-indigo-600 text-white font-bold text-lg rounded-2xl hover:bg-indigo-700 transition-colors shadow"
          >
            Continue to Shipping
          </button>
        </>
      )}

      {step === 2 && renderShippingForm()}
      {step === 3 && renderReviewAndPay()}
    </div>
  );
};

export default Cart;






