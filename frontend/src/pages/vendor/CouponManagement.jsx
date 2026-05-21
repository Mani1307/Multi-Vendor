import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Ticket, Plus } from 'lucide-react';

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [formData, setFormData] = useState({
    code: '', discountType: 'PERCENTAGE', discountValue: '', minOrderAmount: 0, validTo: ''
  });
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchCoupons();
  }, [user.token]);

  const fetchCoupons = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/coupons/my', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setCoupons(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/coupons/add', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Coupon created!');
      setFormData({ code: '', discountType: 'PERCENTAGE', discountValue: '', minOrderAmount: 0, validTo: '' });
      fetchCoupons();
    } catch (err) {
      alert('Error creating coupon');
    }
  };

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <Ticket className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Manage Coupons</h1>
      </div>

      <form onSubmit={handleCreateCoupon} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mx-1 mb-8 space-y-4">
        <h3 className="font-bold text-gray-900 border-b pb-2">Create New Coupon</h3>
        
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Coupon Code</label>
          <input type="text" required placeholder="SUMMER50" className="w-full p-2 border border-gray-200 rounded-lg text-sm uppercase" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
            <select className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white" value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})}>
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Value</label>
            <input type="number" required min="1" className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: e.target.value})} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Min Order (₹)</label>
            <input type="number" min="0" className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={formData.minOrderAmount} onChange={e => setFormData({...formData, minOrderAmount: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Valid Until</label>
            <input type="date" required className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={formData.validTo} onChange={e => setFormData({...formData, validTo: e.target.value})} />
          </div>
        </div>

        <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 flex items-center justify-center gap-2 mt-2">
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </form>

      <div className="px-1 space-y-3">
        <h3 className="font-bold text-gray-900 mb-3 px-1">Active Coupons ({coupons.length})</h3>
        {coupons.map(coupon => (
          <div key={coupon._id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <div className="font-bold text-indigo-700 bg-indigo-50 inline-block px-2 py-0.5 rounded text-sm mb-1">{coupon.code}</div>
              <p className="text-gray-900 font-medium text-sm">
                {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
              </p>
              <p className="text-xs text-gray-500">Min spend: ₹{coupon.minOrderAmount}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-orange-500 font-medium">Expires</p>
              <p className="text-xs font-bold text-gray-700">{new Date(coupon.validTo).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CouponManagement;
