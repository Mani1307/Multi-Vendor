import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { BookOpen, Plus, Search, CheckCircle, Clock, IndianRupee, Trash2, ArrowRight } from 'lucide-react';

const KhataBook = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  
  // New entry form
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    itemsTaken: '',
    totalAmount: ''
  });

  // Payment form
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    fetchEntries();
  }, [user.token]);

  const fetchEntries = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/khata', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setEntries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/khata', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowModal(false);
      setFormData({ customerName: '', customerPhone: '', itemsTaken: '', totalAmount: '' });
      fetchEntries();
    } catch (err) {
      alert('Error adding entry: ' + (err.response?.data?.msg || err.message));
      console.error(err.response?.data || err);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`http://localhost:5000/api/khata/${selectedEntry._id}/pay`, { paymentAmount }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShowPayModal(false);
      setPaymentAmount('');
      setSelectedEntry(null);
      fetchEntries();
    } catch (err) {
      alert('Error updating payment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/khata/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchEntries();
    } catch (err) {
      alert('Error deleting record');
    }
  };

  const filteredEntries = entries.filter(e => 
    e.customerName.toLowerCase().includes(search.toLowerCase()) || 
    e.customerPhone.includes(search)
  );

  const totalPending = entries.reduce((acc, curr) => curr.status === 'PENDING' ? acc + (curr.totalAmount - curr.amountPaid) : acc, 0);

  if (loading) return <div className="text-center py-10">Loading Khata Book...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-indigo-600" /> Khata Book
          </h1>
          <p className="text-gray-500 mt-1">Manage customer credits and pending payments</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" /> New Entry
        </button>
      </div>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 p-6 rounded-2xl mb-8 flex items-center justify-between">
        <div>
          <h3 className="text-red-800 font-bold text-lg">Total Pending Market Credit</h3>
          <p className="text-sm text-red-600">Amount owed by customers</p>
        </div>
        <div className="text-3xl font-extrabold text-red-600 flex items-center">
          <IndianRupee className="w-6 h-6 mr-1" /> {totalPending.toFixed(2)}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by name or phone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none focus:outline-none w-full text-sm font-medium"
          />
        </div>
        
        {filteredEntries.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No records found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredEntries.map(entry => {
              const balance = entry.totalAmount - entry.amountPaid;
              return (
                <div key={entry._id} className="p-5 hover:bg-gray-50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-gray-900 text-lg">{entry.customerName}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${entry.status === 'CLEARED' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'} flex items-center gap-1`}>
                        {entry.status === 'CLEARED' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {entry.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 font-medium mb-2">{entry.customerPhone} • {new Date(entry.createdAt).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-700 bg-gray-100 inline-block px-3 py-1 rounded-lg">Items: {entry.itemsTaken}</p>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Total</p>
                      <p className="font-bold text-gray-900">₹{entry.totalAmount}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Paid</p>
                      <p className="font-bold text-green-600">₹{entry.amountPaid}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Balance</p>
                      <p className={`font-extrabold ${balance > 0 ? 'text-red-600' : 'text-gray-900'}`}>₹{balance}</p>
                    </div>
                    
                    <div className="flex flex-col gap-2 border-l border-gray-200 pl-4 ml-2">
                      {entry.status === 'PENDING' && (
                        <button 
                          onClick={() => { setSelectedEntry(entry); setShowPayModal(true); }}
                          className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition"
                        >
                          Add Payment
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(entry._id)}
                        className="text-xs font-bold text-red-500 hover:text-red-700 transition flex items-center gap-1 justify-end"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-100 bg-indigo-600 text-white flex justify-between items-center">
              <h2 className="text-xl font-bold">New Khata Entry</h2>
              <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white"><Plus className="w-6 h-6 rotate-45" /></button>
            </div>
            <form onSubmit={handleAddEntry} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Customer Name</label>
                <input required type="text" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} placeholder="e.g. Rahul Kumar" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                <input required type="tel" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" value={formData.customerPhone} onChange={e => setFormData({...formData, customerPhone: e.target.value})} placeholder="e.g. 9876543210" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Items Taken (Summary)</label>
                <textarea required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" rows="2" value={formData.itemsTaken} onChange={e => setFormData({...formData, itemsTaken: e.target.value})} placeholder="e.g. 5kg Rice, 2 Soap, 1 Oil packet" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Total Bill Amount (₹)</label>
                <input required type="number" min="1" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm" value={formData.totalAmount} onChange={e => setFormData({...formData, totalAmount: e.target.value})} placeholder="0.00" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl mt-2 hover:bg-indigo-700">Save Entry</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showPayModal && selectedEntry && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900">Receive Payment</h2>
              <button onClick={() => { setShowPayModal(false); setSelectedEntry(null); }} className="text-gray-500 hover:text-gray-900"><Plus className="w-5 h-5 rotate-45" /></button>
            </div>
            <form onSubmit={handleAddPayment} className="p-6">
              <div className="mb-4 bg-yellow-50 border border-yellow-100 p-3 rounded-xl">
                <p className="text-sm text-yellow-800 font-medium">Customer: <b>{selectedEntry.customerName}</b></p>
                <p className="text-sm text-yellow-800 font-medium">Pending Balance: <b>₹{selectedEntry.totalAmount - selectedEntry.amountPaid}</b></p>
              </div>
              <div className="mb-5">
                <label className="block text-xs font-bold text-gray-700 mb-1">Payment Received (₹)</label>
                <input 
                  required 
                  type="number" 
                  min="1" 
                  max={selectedEntry.totalAmount - selectedEntry.amountPaid}
                  className="w-full p-3 bg-white border border-gray-200 rounded-xl text-lg font-bold" 
                  value={paymentAmount} 
                  onChange={e => setPaymentAmount(e.target.value)} 
                  placeholder="Enter amount" 
                />
              </div>
              <button type="submit" className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 flex items-center justify-center gap-2">
                Mark Paid <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KhataBook;
