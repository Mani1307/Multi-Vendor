import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, ShoppingBag } from 'lucide-react';

const AnalyticsDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, salesRes, topRes] = await Promise.all([
          axios.get('http://localhost:5000/api/analytics/dashboard', { headers: { Authorization: `Bearer ${user.token}` } }),
          axios.get('http://localhost:5000/api/analytics/sales?period=weekly', { headers: { Authorization: `Bearer ${user.token}` } }),
          axios.get('http://localhost:5000/api/analytics/top-products', { headers: { Authorization: `Bearer ${user.token}` } })
        ]);
        setDashboardData(dashRes.data);
        setSalesData(salesRes.data);
        setTopProducts(topRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading analytics...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 px-1 mb-2">Analytics Dashboard</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-1">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><TrendingUp className="w-4 h-4"/> <span className="text-sm font-medium">Today's Sales</span></div>
          <p className="text-2xl font-extrabold text-gray-900">₹{dashboardData?.today?.sales || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><ShoppingBag className="w-4 h-4"/> <span className="text-sm font-medium">Today's Orders</span></div>
          <p className="text-2xl font-extrabold text-gray-900">{dashboardData?.today?.orders || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><TrendingUp className="w-4 h-4"/> <span className="text-sm font-medium">Lifetime Sales</span></div>
          <p className="text-2xl font-extrabold text-gray-900">₹{dashboardData?.lifetime?.sales || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><Users className="w-4 h-4"/> <span className="text-sm font-medium">Customers</span></div>
          <p className="text-2xl font-extrabold text-gray-900">{dashboardData?.lifetime?.customers || 0}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mx-1">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Sales Overview (Last 7 Days)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{fontSize: 12}} tickLine={false} axisLine={false} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
              <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
              <Tooltip formatter={(value) => [`₹${value}`, 'Sales']} labelFormatter={(label) => `Date: ${label}`} />
              <Line type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mx-1">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Top Products</h2>
        <div className="space-y-4">
          {topProducts.length === 0 ? <p className="text-gray-500 text-sm">No sales data yet.</p> : null}
          {topProducts.map((product, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">{idx + 1}</div>
                <p className="font-medium text-gray-900">{product.name}</p>
              </div>
              <p className="font-bold text-gray-900">₹{product.revenue}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
