import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Landmark, ArrowUpRight, Clock, CheckCircle } from 'lucide-react';

const EarningsPayouts = () => {
  const [data, setData] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchData();
  }, [user.token]);

  const fetchData = async () => {
    try {
      const [earningsRes, payoutsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/payouts/earnings', { headers: { Authorization: `Bearer ${user.token}` } }),
        axios.get('http://localhost:5000/api/payouts/my', { headers: { Authorization: `Bearer ${user.token}` } })
      ]);
      setData(earningsRes.data);
      setPayouts(payoutsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    if (data.availableBalance <= 0) return alert('No available balance to withdraw');
    const amount = prompt(`Enter amount to withdraw (Max ₹${data.availableBalance.toFixed(2)}):`, data.availableBalance);
    if (!amount || isNaN(amount) || amount <= 0 || amount > data.availableBalance) return alert('Invalid amount');

    try {
      await axios.post('http://localhost:5000/api/payouts/request', { amount }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Payout requested successfully!');
      fetchData();
    } catch (err) {
      alert('Error requesting payout');
    }
  };

  if (loading) return <div className="text-center py-10">Loading earnings...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <Landmark className="w-8 h-8 text-indigo-600" />
        <h1 className="text-3xl font-extrabold text-gray-900">Earnings & Payouts</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 px-1">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-xl"></div>
          <p className="text-indigo-100 font-medium mb-1 relative z-10">Available for Payout</p>
          <h2 className="text-4xl font-extrabold relative z-10 mb-6">₹{data?.availableBalance.toFixed(2) || '0.00'}</h2>
          <button onClick={handleRequestPayout} className="w-full bg-white text-indigo-700 font-bold py-3 rounded-xl hover:bg-indigo-50 transition-colors relative z-10">
            Request Withdrawal
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col justify-center space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-gray-50">
            <span className="text-gray-500 font-medium text-sm">Total Lifetime Sales</span>
            <span className="font-bold text-gray-900">₹{data?.totalSales.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b border-gray-50">
            <span className="text-gray-500 font-medium text-sm">Platform Commission (10%)</span>
            <span className="font-bold text-red-500">-₹{data?.platformCommission.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-medium text-sm">Total Withdrawn</span>
            <span className="font-bold text-green-600">₹{data?.totalWithdrawn.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="px-1">
        <h3 className="font-bold text-gray-900 mb-4 px-1">Payout History</h3>
        {payouts.length === 0 ? (
          <p className="text-center text-gray-500 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm">No payout requests yet.</p>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {payouts.map(p => (
              <div key={p._id} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">Withdrawal to Bank</p>
                    <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-gray-900 text-sm mb-1">₹{p.amount.toFixed(2)}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                    p.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 
                    p.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {p.status === 'COMPLETED' && <CheckCircle className="w-3 h-3 inline mr-1" />}
                    {p.status === 'REQUESTED' || p.status === 'PROCESSING' ? <Clock className="w-3 h-3 inline mr-1" /> : null}
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EarningsPayouts;
