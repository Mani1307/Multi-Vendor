import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownRight, Plus } from 'lucide-react';

const Wallet = () => {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchWallet();
  }, [user.token]);

  const fetchWallet = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/wallet/balance', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setWallet(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async () => {
    const amount = prompt('Enter amount to add to wallet (Simulated):');
    if (!amount || isNaN(amount) || amount <= 0) return;

    try {
      await axios.post('http://localhost:5000/api/wallet/transaction', {
        type: 'DEPOSIT',
        amount: Number(amount),
        description: 'Added via bank transfer'
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchWallet();
    } catch (err) {
      alert('Error adding money');
    }
  };

  if (loading) return <div className="text-center py-10">Loading wallet...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <WalletIcon className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Wallet</h1>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-6 text-white shadow-lg mb-8 mx-1 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-xl"></div>
        <p className="text-indigo-100 font-medium mb-1 relative z-10">Available Balance</p>
        <h2 className="text-4xl font-extrabold relative z-10 mb-6">₹{wallet?.balance.toFixed(2) || '0.00'}</h2>
        
        <button onClick={handleAddMoney} className="w-full bg-white text-indigo-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors relative z-10">
          <Plus className="w-5 h-5" /> Add Money
        </button>
      </div>

      <div className="px-1">
        <h3 className="font-bold text-gray-900 mb-4 px-1">Recent Transactions</h3>
        {wallet?.transactions.length === 0 ? (
          <p className="text-center text-gray-500 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm">No transactions yet.</p>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {wallet?.transactions.slice().reverse().map((tx, idx) => {
              const isCredit = tx.type === 'DEPOSIT' || tx.type === 'EARNED';
              return (
                <div key={idx} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCredit ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {isCredit ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{tx.description || tx.type}</p>
                      <p className="text-xs text-gray-400">{new Date(tx.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                    </div>
                  </div>
                  <p className={`font-extrabold text-sm ${isCredit ? 'text-green-600' : 'text-gray-900'}`}>
                    {isCredit ? '+' : '-'}₹{tx.amount.toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallet;
