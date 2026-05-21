import React, { useState } from 'react';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';

const PredictiveTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [trackingData, setTrackingData] = useState(null);

  const handleTrack = (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    // Mock tracking data response
    setTrackingData({
      id: orderId,
      status: 'IN_TRANSIT',
      predictedETA: 'Today, 2:45 PM',
      confidence: 'High (92%)',
      currentLocation: 'Downtown Distribution Center',
      history: [
        { status: 'Order Placed', time: 'Yesterday, 10:00 AM', done: true },
        { status: 'Prepared by Shop', time: 'Yesterday, 1:30 PM', done: true },
        { status: 'Out for Delivery', time: 'Today, 9:15 AM', done: true },
        { status: 'Delivered', time: 'Pending', done: false }
      ]
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Predictive Tracking</h1>
        <p className="text-gray-500">Track your order with AI-powered delivery estimates</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <form onSubmit={handleTrack} className="flex gap-4 max-w-lg">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID (e.g. ORD-12345)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">
            Track
          </button>
        </form>
      </div>

      {trackingData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100">
              <div className="flex items-center gap-3 mb-4 text-indigo-600">
                <Clock size={24} />
                <h3 className="font-bold text-lg">AI Predicted ETA</h3>
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-2">{trackingData.predictedETA}</p>
              <p className="text-sm text-indigo-700 bg-indigo-100 inline-block px-3 py-1 rounded-full font-medium">
                Confidence: {trackingData.confidence}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Current Location</h3>
              <p className="text-gray-600 flex items-center gap-2">
                <Truck size={16} /> {trackingData.currentLocation}
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-bold text-xl text-gray-900 mb-6">Tracking Timeline</h3>
              <div className="relative">
                {/* Vertical line connecting steps */}
                <div className="absolute top-0 bottom-0 left-4 w-0.5 bg-gray-200"></div>
                
                <div className="space-y-8 relative">
                  {trackingData.history.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 flex-shrink-0 ${step.done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                        {step.done ? <CheckCircle size={16} /> : <div className="w-2 h-2 bg-gray-400 rounded-full"></div>}
                      </div>
                      <div>
                        <p className={`font-semibold ${step.done ? 'text-gray-900' : 'text-gray-500'}`}>{step.status}</p>
                        <p className="text-sm text-gray-500">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictiveTracking;
