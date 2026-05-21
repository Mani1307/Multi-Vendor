import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Ticket, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const Offers = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/coupons/available', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setCoupons(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading offers...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <Ticket className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Offers & Coupons</h1>
      </div>

      <div className="space-y-4 px-1">
        {coupons.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Ticket className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No active coupons available right now.</p>
          </div>
        ) : (
          coupons.map(coupon => (
            <div key={coupon._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-5 flex-1 relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-50 rounded-bl-full -z-10"></div>
                <div className="flex justify-between items-start mb-3">
                  <div className="bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-md border border-indigo-200 border-dashed inline-block tracking-widest text-sm">
                    {coupon.code}
                  </div>
                  {coupon.shop && (
                    <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                      {coupon.shop.shopName}
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-gray-900 text-lg mb-1">
                  {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                </h3>
                <p className="text-gray-500 text-xs mb-4">
                  Valid on orders above ₹{coupon.minOrderAmount}
                </p>
                <div className="flex items-center gap-1 text-xs font-medium text-orange-500 bg-orange-50 inline-flex px-2 py-1 rounded-md">
                  <Clock className="w-3 h-3" /> Expires: {new Date(coupon.validTo).toLocaleDateString()}
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex justify-between items-center">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Tap to copy code</p>
                <button 
                  onClick={() => { navigator.clipboard.writeText(coupon.code); alert('Code copied!'); }}
                  className="bg-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-lg hover:bg-indigo-700"
                >
                  COPY
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Offers;
