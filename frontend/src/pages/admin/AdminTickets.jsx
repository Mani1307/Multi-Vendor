import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert, CheckCircle } from 'lucide-react';

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTickets();
  }, [user.token]);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/support/all', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`http://localhost:5000/api/support/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchTickets();
    } catch (err) {
      alert('Error updating ticket');
    }
  };

  if (loading) return <div className="text-center py-10">Loading tickets...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="w-6 h-6 text-red-600" />
        <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
      </div>

      <div className="space-y-4">
        {tickets.length === 0 ? (
          <p className="text-center text-gray-500 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">No tickets found.</p>
        ) : (
          tickets.map(ticket => (
            <div key={ticket._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${ticket.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {ticket.status}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold">{ticket.type}</span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{ticket.subject}</h3>
                <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-3 rounded-xl border border-gray-100">{ticket.message}</p>
                <p className="text-xs text-gray-400 mt-2">By {ticket.userId?.name} ({ticket.userId?.role}) on {new Date(ticket.createdAt).toLocaleDateString()}</p>
              </div>
              
              {ticket.status !== 'RESOLVED' && (
                <button 
                  onClick={() => updateStatus(ticket._id, 'RESOLVED')}
                  className="bg-indigo-50 text-indigo-600 font-bold px-4 py-2 rounded-xl text-sm border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-2 flex-shrink-0"
                >
                  <CheckCircle className="w-4 h-4" /> Mark Resolved
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminTickets;
