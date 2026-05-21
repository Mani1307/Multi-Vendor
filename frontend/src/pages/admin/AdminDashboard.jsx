import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Users, Store, DollarSign, Activity, Settings, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/admin/analytics', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user, navigate]);

  if (loading) return <div className="text-center py-10">Loading admin data...</div>;

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-8">
        <LayoutDashboard className="w-8 h-8 text-indigo-600" />
        <h1 className="text-3xl font-extrabold text-gray-900">Super Admin Portal</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-50 p-4 rounded-xl text-indigo-600"><Users className="w-8 h-8" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Users</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-4 rounded-xl text-blue-600"><Store className="w-8 h-8" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Vendors/Shops</p>
            <h3 className="text-2xl font-bold text-gray-900">{stats?.totalVendors || 0}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-50 p-4 rounded-xl text-green-600"><Activity className="w-8 h-8" /></div>
          <div>
            <p className="text-sm font-medium text-gray-500">Platform GMV</p>
            <h3 className="text-2xl font-bold text-gray-900">₹{stats?.totalSales?.toFixed(2) || '0.00'}</h3>
          </div>
        </div>
        <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-md flex items-center gap-4">
          <div className="bg-indigo-500 p-4 rounded-xl text-white"><DollarSign className="w-8 h-8" /></div>
          <div>
            <p className="text-sm font-medium text-indigo-100">Platform Revenue</p>
            <h3 className="text-2xl font-extrabold text-white">₹{stats?.platformRevenue?.toFixed(2) || '0.00'}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/admin/vendors" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gray-50 p-3 rounded-lg text-gray-600"><Settings className="w-6 h-6" /></div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Manage Vendors</h3>
              <p className="text-sm text-gray-500">View and moderate all vendor accounts</p>
            </div>
          </div>
          <span className="text-indigo-600 font-bold">&rarr;</span>
        </Link>
        <Link to="/admin/tickets" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-indigo-300 transition-colors flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-red-50 p-3 rounded-lg text-red-500"><ShieldAlert className="w-6 h-6" /></div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Support Tickets & Disputes</h3>
              <p className="text-sm text-gray-500">Resolve customer and vendor issues</p>
            </div>
          </div>
          <span className="text-indigo-600 font-bold">&rarr;</span>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
