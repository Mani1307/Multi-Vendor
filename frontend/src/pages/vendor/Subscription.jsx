import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { CreditCard, CheckCircle } from 'lucide-react';

const Subscription = () => {
  const [plans, setPlans] = useState([]);
  const [mySub, setMySub] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, mySubRes] = await Promise.all([
          axios.get('http://localhost:5000/api/subscriptions/plans'),
          axios.get('http://localhost:5000/api/subscriptions/my', { headers: { Authorization: `Bearer ${user.token}` } })
        ]);
        setPlans(plansRes.data);
        setMySub(mySubRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.token]);

  const handleSubscribe = async (planId) => {
    // In MVP, we skip Razorpay/Stripe redirect and just activate it.
    if (!window.confirm("Simulate Payment and Subscribe?")) return;
    try {
      await axios.post('http://localhost:5000/api/subscriptions/subscribe', { planId }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Subscribed successfully!');
      window.location.reload();
    } catch (err) {
      alert('Error subscribing');
    }
  };

  if (loading) return <div className="text-center py-10">Loading plans...</div>;

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-8 px-1">
        <CreditCard className="w-8 h-8 text-indigo-600" />
        <h1 className="text-3xl font-extrabold text-gray-900">Subscription Plans</h1>
      </div>

      {mySub && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 mb-8 flex justify-between items-center mx-1">
          <div>
            <p className="text-sm font-bold text-indigo-600 mb-1">Current Active Plan</p>
            <h2 className="text-2xl font-extrabold text-gray-900">{mySub.planId.name}</h2>
            <p className="text-xs text-gray-500 mt-1">Valid until {new Date(mySub.endDate).toLocaleDateString()}</p>
          </div>
          <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> Active
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-1">
        {plans.map(plan => (
          <div key={plan._id} className={`bg-white rounded-3xl p-6 shadow-sm border-2 ${mySub?.planId._id === plan._id ? 'border-indigo-500 relative' : 'border-gray-100 hover:border-indigo-200 transition-colors'}`}>
            {mySub?.planId._id === plan._id && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">CURRENT</span>
            )}
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">{plan.name}</h3>
            <div className="text-center mb-6">
              <span className="text-3xl font-extrabold text-gray-900">₹{plan.price}</span>
              <span className="text-gray-500 text-sm">/{plan.duration}mo</span>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <p className="text-center font-bold text-indigo-700 text-sm mb-1">{plan.commissionRate}% Commission</p>
              <p className="text-center text-xs text-gray-500">Platform fee per sale</p>
            </div>

            <ul className="space-y-3 mb-8">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500" /> {f}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => handleSubscribe(plan._id)}
              disabled={mySub?.planId._id === plan._id}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${mySub?.planId._id === plan._id ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}
            >
              {mySub?.planId._id === plan._id ? 'Current Plan' : 'Subscribe Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Subscription;
