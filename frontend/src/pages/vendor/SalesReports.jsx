import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Download, FileText, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const SalesReports = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchBills();
  }, [user.token]);

  const fetchBills = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bill/shop/sales-report', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setBills(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportSales = () => {
    window.open(`http://localhost:5000/api/reports/sales/export?token=${user.token}`, '_blank');
  };

  if (loading) return <div className="text-center py-10">Loading reports...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 px-1">
        <h1 className="text-2xl font-bold text-gray-900">Sales Reports & Bills</h1>
        <div className="flex gap-2">
          <button onClick={handleExportSales} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm">
            <Download className="w-4 h-4" /> Export Excel
          </button>
          <Link to="/vendor/generate-bill" className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> New Bill
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-sm text-gray-600">
              <th className="p-4 font-semibold">Bill ID</th>
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Customer</th>
              <th className="p-4 font-semibold">Amount</th>
              <th className="p-4 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr><td colSpan="5" className="p-4 text-center text-gray-500">No bills generated yet.</td></tr>
            ) : (
              bills.map(bill => (
                <tr key={bill._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-sm text-gray-500 font-mono">...{bill._id.slice(-6)}</td>
                  <td className="p-4 text-sm text-gray-900">{new Date(bill.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <p className="font-bold text-gray-900 text-sm">{bill.customerName}</p>
                    <p className="text-xs text-gray-500">{bill.customerPhone}</p>
                  </td>
                  <td className="p-4 font-extrabold text-gray-900">₹{bill.totalAmount.toFixed(2)}</td>
                  <td className="p-4 text-right">
                    <a href={`http://localhost:5000/api/bill/${bill._id}/download`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium bg-indigo-50 px-3 py-1.5 rounded-lg">
                      <FileText className="w-4 h-4" /> PDF
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesReports;
