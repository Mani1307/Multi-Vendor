import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { NotificationContext } from '../../context/NotificationContext';
import { Package, Clock, CheckCircle, XCircle, Bell } from 'lucide-react';

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  ACCEPTED: 'bg-blue-100 text-blue-800 border-blue-200',
  PROCESSING: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  READY: 'bg-green-100 text-green-800 border-green-200',
  DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200'
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const { fetchUnreadCount } = useContext(NotificationContext);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, notifsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/orders/my', {
          headers: { Authorization: `Bearer ${user.token}` }
        }),
        axios.get('http://localhost:5000/api/orders/notifications/customer', {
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

  const markAsRead = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/orders/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-10">Loading orders...</div>;

  const unreadNotifs = notifications.filter(n => !n.isRead);

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
          <Package size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Notifications Banner */}
      {unreadNotifs.length > 0 && (
        <div className="mb-6 space-y-3">
          {unreadNotifs.map(n => (
            <div key={n._id} className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
              <Bell className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-blue-900 text-sm font-medium">{n.message}</p>
                <p className="text-blue-500 text-xs mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => markAsRead(n._id)} className="text-xs text-blue-600 font-semibold hover:underline flex-shrink-0">
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-500">Your placed orders will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{order.orderId}</h3>
                  <p className="text-sm text-gray-500">{order.shop?.shopName}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[order.status]}`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.product?.image ? (
                        <img src={`http://localhost:5000${item.product.image}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">—</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{item.product?.name || 'Product'}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.price}</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900">₹{(item.quantity * item.price).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock size={12} /> {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <div className="text-right">
                  {order.discount > 0 && (
                    <p className="text-xs text-green-600">Discount: -₹{order.discount.toFixed(2)}</p>
                  )}
                  <p className="font-bold text-gray-900">Total: ₹{order.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
