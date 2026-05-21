import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { NotificationContext } from '../../context/NotificationContext';
import { Package, Bell, Clock, ChevronDown, Truck } from 'lucide-react';

const statusFlow = ['PENDING', 'ACCEPTED', 'PROCESSING', 'READY', 'DELIVERED'];

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  ACCEPTED: 'bg-blue-100 text-blue-800 border-blue-200',
  PROCESSING: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  READY: 'bg-green-100 text-green-800 border-green-200',
  DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200'
};

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [trackingForm, setTrackingForm] = useState({}); // { orderId: { trackingNumber: '', courierPartner: '' } }
  const { user } = useContext(AuthContext);
  const { fetchUnreadCount } = useContext(NotificationContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, notifsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/orders/vendor', {
          headers: { Authorization: `Bearer ${user.token}` }
        }),
        axios.get('http://localhost:5000/api/orders/notifications/vendor', {
          headers: { Authorization: `Bearer ${user.token}` }
        })
      ]);
      setOrders(ordersRes.data);
      setNotifications(notifsRes.data);
      setLoading(false);

      // Auto mark unread notifications as read
      const unreadIds = notifsRes.data.filter(n => !n.isRead).map(n => n._id);
      if (unreadIds.length > 0) {
        await Promise.all(unreadIds.map(id => 
          axios.patch(`http://localhost:5000/api/orders/notifications/${id}/read`, {}, {
            headers: { Authorization: `Bearer ${user.token}` }
          })
        ));
        fetchUnreadCount(); // Refresh global count
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      fetchData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Error updating status');
    }
  };

  const updateTracking = async (orderId) => {
    try {
      const { trackingNumber, courierPartner } = trackingForm[orderId] || {};
      if (!trackingNumber || !courierPartner) {
        alert('Please enter both Tracking Number and Courier Partner');
        return;
      }
      
      await axios.patch(`http://localhost:5000/api/orders/${orderId}/tracking`, 
        { trackingNumber, courierPartner },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      
      alert('Tracking information updated and sent to customer!');
      setTrackingForm(prev => {
        const newState = { ...prev };
        delete newState[orderId];
        return newState;
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Error updating tracking');
    }
  };

  const handleTrackingChange = (orderId, field, value) => {
    setTrackingForm(prev => ({
      ...prev,
      [orderId]: {
        ...(prev[orderId] || { trackingNumber: '', courierPartner: '' }),
        [field]: value
      }
    }));
  };

  const getNextStatus = (currentStatus) => {
    const idx = statusFlow.indexOf(currentStatus);
    if (idx < 0 || idx >= statusFlow.length - 1) return null;
    return statusFlow[idx + 1];
  };

  const filteredOrders = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);
  const unreadNotifs = notifications.filter(n => !n.isRead);

  if (loading) return <div className="text-center py-10">Loading orders...</div>;

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
            <Package size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Incoming Orders</h1>
            <p className="text-sm text-gray-500">{orders.length} total orders</p>
          </div>
        </div>
        {unreadNotifs.length > 0 && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-full border border-red-200 font-bold text-sm">
            <Bell size={16} /> {unreadNotifs.length} new
          </div>
        )}
      </div>

      {/* Notification Banner */}
      {unreadNotifs.length > 0 && (
        <div className="mb-6 space-y-2">
          {unreadNotifs.slice(0, 3).map(n => (
            <div key={n._id} className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center gap-3">
              <Bell className="w-4 h-4 text-orange-600 flex-shrink-0" />
              <p className="text-orange-900 text-sm font-medium flex-1">{n.message}</p>
              <p className="text-orange-500 text-xs flex-shrink-0">{new Date(n.createdAt).toLocaleTimeString()}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['ALL', ...statusFlow, 'CANCELLED'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filter === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Orders */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No orders</h3>
          <p className="text-gray-500">No {filter !== 'ALL' ? filter.toLowerCase() : ''} orders found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map(order => {
            const nextStatus = getNextStatus(order.status);
            return (
              <div key={order._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{order.orderId}</h3>
                    <p className="text-sm text-gray-500">Customer: {order.user?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <Clock size={12} /> {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-2 mb-4 bg-gray-50 rounded-xl p-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                        {item.product?.image ? (
                          <img src={`http://localhost:5000${item.product.image}`} alt="" className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                      <p className="flex-1 text-sm text-gray-800">{item.product?.name || 'Product'}</p>
                      <p className="text-sm text-gray-600">×{item.quantity}</p>
                      <p className="text-sm font-bold">₹{(item.quantity * item.price).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                  <p className="font-bold text-gray-900 text-lg">₹{order.total.toFixed(2)}</p>
                  
                  <div className="flex gap-2">
                    {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                      <>
                        {nextStatus && (
                          <button
                            onClick={() => updateStatus(order._id, nextStatus)}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors"
                          >
                            Mark as {nextStatus}
                          </button>
                        )}
                        <button
                          onClick={() => updateStatus(order._id, 'CANCELLED')}
                          className="px-4 py-2 bg-red-50 text-red-600 text-sm font-bold rounded-xl hover:bg-red-100 transition-colors border border-red-200"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Tracking Info Form (Only for accepted/processing/ready orders without existing tracking) */}
                {(order.status === 'ACCEPTED' || order.status === 'PROCESSING' || order.status === 'READY') && !order.shippingInfo?.trackingNumber && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-col sm:flex-row gap-3 items-center">
                      <div className="flex-1 w-full">
                        <input 
                          type="text" 
                          placeholder="Courier Partner (e.g. FedEx, BlueDart)" 
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={trackingForm[order._id]?.courierPartner || ''}
                          onChange={(e) => handleTrackingChange(order._id, 'courierPartner', e.target.value)}
                        />
                      </div>
                      <div className="flex-1 w-full">
                        <input 
                          type="text" 
                          placeholder="Tracking Number" 
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={trackingForm[order._id]?.trackingNumber || ''}
                          onChange={(e) => handleTrackingChange(order._id, 'trackingNumber', e.target.value)}
                        />
                      </div>
                      <button 
                        onClick={() => updateTracking(order._id)}
                        className="w-full sm:w-auto px-4 py-2 bg-gray-800 text-white text-sm font-bold rounded-lg hover:bg-gray-900 transition-colors flex items-center justify-center gap-2"
                      >
                        <Truck size={16} /> Add Tracking
                      </button>
                    </div>
                  </div>
                )}

                {/* Display Existing Tracking */}
                {order.shippingInfo?.trackingNumber && (
                  <div className="mt-4 bg-indigo-50 rounded-lg p-3 flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
                      <Truck size={16} />
                    </div>
                    <div>
                      <p className="text-xs text-indigo-500 font-medium">Tracking Information</p>
                      <p className="text-sm font-bold text-indigo-900">
                        {order.shippingInfo.courierPartner} - {order.shippingInfo.trackingNumber}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VendorOrders;
