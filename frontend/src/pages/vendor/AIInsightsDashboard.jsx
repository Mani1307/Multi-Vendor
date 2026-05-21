import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, AlertTriangle, Zap } from 'lucide-react';

const mockData = [
  { month: 'Jan', revenue: 4000, projected: 4400 },
  { month: 'Feb', revenue: 3000, projected: 3200 },
  { month: 'Mar', revenue: 2000, projected: 2500 },
  { month: 'Apr', revenue: 2780, projected: 3000 },
  { month: 'May', revenue: 1890, projected: 2100 },
  { month: 'Jun', revenue: 2390, projected: 2800 },
];

const AIInsightsDashboard = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
          <Zap size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Insights Dashboard</h1>
          <p className="text-gray-500">Predictive analytics and health monitoring for your shop</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-gray-600">Predicted Revenue (Next 30 Days)</h3>
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-900">$12,450</p>
          <p className="text-sm text-green-600 mt-2 font-medium">+15% vs last 30 days</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-gray-600">Customer Churn Risk</h3>
            <AlertTriangle className="text-amber-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-900">4.2%</p>
          <p className="text-sm text-gray-500 mt-2">12 customers at risk of leaving</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-gray-600">Avg Customer Lifetime Value</h3>
            <Users className="text-indigo-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-900">$340</p>
          <p className="text-sm text-indigo-600 mt-2 font-medium">Highly loyal user base</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Revenue vs AI Projection</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} />
                <Line type="monotone" dataKey="projected" stroke="#9ca3af" strokeDasharray="5 5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Market Demand by Category</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Electronics', demand: 85 },
                { name: 'Fashion', demand: 60 },
                { name: 'Groceries', demand: 95 },
                { name: 'Home', demand: 45 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="demand" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsDashboard;
