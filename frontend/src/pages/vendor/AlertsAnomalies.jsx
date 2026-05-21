import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Bell, CheckCircle } from 'lucide-react';

const AlertsAnomalies = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await axios.get('/api/ai/alerts', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setAlerts(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-red-100 rounded-lg text-red-600">
          <AlertTriangle size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alerts & Anomalies</h1>
          <p className="text-gray-500">Smart AI notifications for unusual activity</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">Checking for anomalies...</div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert._id} className={`p-5 rounded-xl border flex gap-4 ${
              alert.severity === 'HIGH' ? 'bg-red-50 border-red-200' :
              alert.severity === 'MEDIUM' ? 'bg-amber-50 border-amber-200' :
              'bg-blue-50 border-blue-200'
            }`}>
              <div className={`mt-1 flex-shrink-0 ${
                alert.severity === 'HIGH' ? 'text-red-500' :
                alert.severity === 'MEDIUM' ? 'text-amber-500' :
                'text-blue-500'
              }`}>
                {alert.severity === 'HIGH' ? <AlertTriangle size={24} /> : <Bell size={24} />}
              </div>
              <div className="flex-1">
                <h3 className={`font-bold text-lg mb-1 ${
                  alert.severity === 'HIGH' ? 'text-red-900' :
                  alert.severity === 'MEDIUM' ? 'text-amber-900' :
                  'text-blue-900'
                }`}>
                  {alert.type.replace(/_/g, ' ')}
                </h3>
                <p className={
                  alert.severity === 'HIGH' ? 'text-red-800' :
                  alert.severity === 'MEDIUM' ? 'text-amber-800' :
                  'text-blue-800'
                }>
                  {alert.message}
                </p>
                <div className="mt-4 flex gap-3">
                  <button className="px-4 py-2 bg-white rounded-lg text-sm font-semibold shadow-sm border border-gray-200 hover:bg-gray-50">
                    Take Action
                  </button>
                  <button className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {alerts.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">All Clear!</h3>
              <p className="text-gray-500">No anomalies detected in your shop.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AlertsAnomalies;
