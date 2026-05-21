import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Package } from 'lucide-react';

const DemandForecast = () => {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const res = await axios.get('/api/ai/forecast/demand', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setForecast(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchForecast();
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-green-100 rounded-lg text-green-600">
          <TrendingUp size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Demand Forecast</h1>
          <p className="text-gray-500">7-Day predictive sales modeling for your inventory</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
        <h3 className="font-bold text-lg mb-6">Predicted Demand (Next 7 Days)</h3>
        {loading ? (
          <div className="h-80 flex items-center justify-center">Loading AI Forecast...</div>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="demand" stroke="#10b981" fillOpacity={1} fill="url(#colorDemand)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex items-start gap-4">
        <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600 flex-shrink-0">
          <Package size={24} />
        </div>
        <div>
          <h4 className="font-bold text-indigo-900 mb-1">AI Recommendation</h4>
          <p className="text-indigo-800">Based on the upcoming weekend trend, we recommend increasing your stock of <strong>Fresh Produce</strong> by 20% before Friday to meet the projected demand spike.</p>
        </div>
      </div>
    </div>
  );
};

export default DemandForecast;
