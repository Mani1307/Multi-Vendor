import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { HelpCircle, Plus } from 'lucide-react';

const SupportTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ type: 'ORDER_ISSUE', subject: '', message: '' });
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTickets();
  }, [user.token]);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/support/my', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/support/create', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Ticket created successfully!');
      setShowForm(false);
      setFormData({ type: 'ORDER_ISSUE', subject: '', message: '' });
      fetchTickets();
    } catch (err) {
      alert('Error creating ticket');
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="flex items-center gap-3">
          <HelpCircle className="w-8 h-8 text-indigo-600" />
          <h1 className="text-3xl font-extrabold text-gray-900">Support / Help</h1>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white font-bold px-4 py-2 rounded-xl text-sm hover:bg-indigo-700 flex items-center gap-2">
          {showForm ? 'Cancel' : <><Plus className="w-4 h-4"/> Raise Issue</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mx-1 mb-8 space-y-4">
          <h2 className="font-bold text-gray-900 border-b pb-2">Create Support Ticket</h2>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Issue Type</label>
            <select required className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option value="ORDER_ISSUE">Order Issue</option>
              <option value="PAYMENT_ISSUE">Payment / Refund</option>
              <option value="ACCOUNT_ISSUE">Account Issue</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Subject</label>
            <input type="text" required className="w-full p-2 border border-gray-200 rounded-lg text-sm" placeholder="E.g., Missing item in order" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Message</label>
            <textarea required rows="4" className="w-full p-2 border border-gray-200 rounded-lg text-sm" placeholder="Please describe the issue..." value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}></textarea>
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2 rounded-xl">Submit Ticket</button>
        </form>
      )}

      <div className="space-y-4 px-1">
        {tickets.length === 0 ? (
          <p className="text-center text-gray-500 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">No tickets found.</p>
        ) : (
          tickets.map(ticket => (
            <div key={ticket._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-900">{ticket.subject}</h3>
                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${ticket.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {ticket.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3 bg-gray-50 p-3 rounded-lg border border-gray-100">{ticket.message}</p>
              <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
                <span>Type: {ticket.type.replace('_', ' ')}</span>
                <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SupportTickets;
