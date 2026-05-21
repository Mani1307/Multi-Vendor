import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Store, PlusCircle, Package, ClipboardList, AlertTriangle, BarChart2, FileText, Settings, Ticket, MessageSquare, CreditCard, Landmark, HelpCircle, Zap, TrendingUp, Bell, Cpu, ShoppingBag, Megaphone, BookOpen } from 'lucide-react';

const Dashboard = () => {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [announcementText, setAnnouncementText] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/shop/my', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setShop(res.data);
        setAnnouncementText(res.data.announcement || '');
      } catch (err) {
        if (err.response?.status === 404) {
          navigate('/vendor/create-shop');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, [user.token, navigate]);

  if (loading) return <div className="text-center py-10">Loading dashboard...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Vendor Dashboard</h1>
      {shop && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-6">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl text-white shadow-lg shadow-indigo-200">
                <Store className="w-10 h-10" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-extrabold text-gray-900">{shop.shopName}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${shop.isOpen ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'} flex items-center gap-1`}>
                    <span className={`w-2 h-2 rounded-full ${shop.isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                    {shop.isOpen ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
                <p className="text-gray-500 mt-1">{shop.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={async () => {
                  try {
                    await axios.patch('http://localhost:5000/api/shop/update-location', { isOpen: !shop.isOpen }, { headers: { Authorization: `Bearer ${user.token}` }});
                    setShop({...shop, isOpen: !shop.isOpen});
                  } catch (err) { alert('Error updating status'); }
                }}
                className={`px-4 py-2 rounded-xl font-bold text-sm transition shadow-sm ${shop.isOpen ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
              >
                {shop.isOpen ? 'Close Shop' : 'Open Shop'}
              </button>
              <button 
                onClick={() => window.open(`https://wa.me/?text=Visit%20my%20store%20online!%20http://localhost:5173/shop/${shop._id}`, '_blank')}
                className="px-4 py-2 bg-green-500 text-white rounded-xl font-bold text-sm hover:bg-green-600 transition shadow-sm flex items-center gap-2"
              >
                Share on WhatsApp
              </button>
              <button 
                onClick={() => window.open(`http://localhost:5000/api/shop/${shop._id}/qr-poster`, '_blank')}
                className="px-4 py-2 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition shadow-sm flex items-center gap-2"
              >
                Download QR Poster
              </button>
            </div>
          </div>

          {/* Quick Broadcast Feature */}
          <div className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl flex flex-col md:flex-row items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <Megaphone className="w-6 h-6" />
            </div>
            <div className="flex-1 w-full">
              <h3 className="font-bold text-blue-900 mb-1">Live Storefront Broadcast</h3>
              <div className="flex gap-2 w-full">
                <input 
                  type="text" 
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g. 50% Off on all Sweets Today!" 
                  className="flex-1 px-4 py-2 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                />
                <button 
                  onClick={async () => {
                    try {
                      await axios.patch('http://localhost:5000/api/shop/update-location', { announcement: announcementText }, { headers: { Authorization: `Bearer ${user.token}` }});
                      alert('Broadcast updated successfully!');
                    } catch (err) { alert('Error updating broadcast'); }
                  }}
                  className="px-5 py-2 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition shadow-sm whitespace-nowrap"
                >
                  Broadcast
                </button>
              </div>
              <p className="text-xs text-blue-500 mt-1">This message will instantly appear at the top of your customer shop page.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Unique POS Feature */}
            <Link to="/vendor/advanced-bill" className="flex items-center gap-4 p-5 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl hover:shadow-md transition-all border border-indigo-100 group relative overflow-hidden">
              <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-indigo-50">
                <FileText className="w-8 h-8 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-indigo-900">Offline POS</h3>
                <p className="text-xs text-indigo-600 font-medium">Generate Customer Bill</p>
              </div>
            </Link>
            {/* Unique Khata Book Feature */}
            <Link to="/vendor/khata" className="flex items-center gap-4 p-5 bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl hover:shadow-md transition-all border border-red-100 group relative overflow-hidden">
              <div className="absolute right-0 top-0 w-24 h-24 bg-red-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-red-50 relative z-10">
                <BookOpen className="w-8 h-8 text-red-600" />
              </div>
              <div className="relative z-10">
                <h3 className="font-extrabold text-lg text-red-900">Khata Book</h3>
                <p className="text-xs text-red-600 font-medium">Customer Credit Ledger</p>
              </div>
            </Link>

            <Link to="/vendor/orders" className="flex items-center gap-4 p-5 bg-orange-50 rounded-xl hover:bg-orange-100 hover:text-orange-800 transition-colors border border-orange-200">
              <ShoppingBag className="w-8 h-8 text-orange-600" />
              <div>
                <h3 className="font-bold text-lg text-orange-900">Incoming Orders</h3>
                <p className="text-xs text-orange-600">View & process</p>
              </div>
            </Link>
            <Link to="/vendor/add-product" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <PlusCircle className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Add Product</h3>
                <p className="text-xs text-gray-500">List a new item</p>
              </div>
            </Link>
            <Link to="/vendor/products" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <Package className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Manage Products</h3>
                <p className="text-xs text-gray-500">Edit your listings</p>
              </div>
            </Link>
            <Link to="/vendor/inventory" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <ClipboardList className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Inventory</h3>
                <p className="text-xs text-gray-500">Stock in/out</p>
              </div>
            </Link>
            <Link to="/vendor/low-stock" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-red-50 hover:text-red-700 transition-colors border border-red-100">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <div>
                <h3 className="font-bold text-lg text-red-600">Low Stock Alerts</h3>
                <p className="text-xs text-red-400">Items below threshold</p>
              </div>
            </Link>
            <Link to="/vendor/analytics" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <BarChart2 className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Analytics</h3>
                <p className="text-xs text-gray-500">Sales dashboard</p>
              </div>
            </Link>
            <Link to="/vendor/reports" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <FileText className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Sales Reports</h3>
                <p className="text-xs text-gray-500">Bills & Exports</p>
              </div>
            </Link>
            <Link to="/vendor/settings" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <Settings className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Shop Settings</h3>
                <p className="text-xs text-gray-500">Location & Delivery</p>
              </div>
            </Link>
            <Link to="/vendor/coupons" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <Ticket className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Manage Coupons</h3>
                <p className="text-xs text-gray-500">Create discounts</p>
              </div>
            </Link>
            <Link to="/vendor/reviews" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <MessageSquare className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Reviews & Ratings</h3>
                <p className="text-xs text-gray-500">Customer feedback</p>
              </div>
            </Link>
            <Link to="/vendor/subscription" className="flex items-center gap-4 p-5 bg-indigo-50 rounded-xl hover:bg-indigo-100 hover:text-indigo-800 transition-colors border border-indigo-200">
              <CreditCard className="w-8 h-8 text-indigo-600" />
              <div>
                <h3 className="font-bold text-lg text-indigo-900">Subscription</h3>
                <p className="text-xs text-indigo-600">Manage plan</p>
              </div>
            </Link>
            <Link to="/vendor/payouts" className="flex items-center gap-4 p-5 bg-green-50 rounded-xl hover:bg-green-100 hover:text-green-800 transition-colors border border-green-200">
              <Landmark className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="font-bold text-lg text-green-900">Earnings & Payouts</h3>
                <p className="text-xs text-green-600">Withdraw funds</p>
              </div>
            </Link>
            <Link to="/vendor/support" className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl hover:bg-indigo-50 hover:text-indigo-700 transition-colors border border-gray-200">
              <HelpCircle className="w-8 h-8 text-indigo-500" />
              <div>
                <h3 className="font-bold text-lg text-gray-900">Support Center</h3>
                <p className="text-xs text-gray-500">Get help</p>
              </div>
            </Link>
            <Link to="/vendor/ai-insights" className="flex items-center gap-4 p-5 bg-blue-50 rounded-xl hover:bg-blue-100 hover:text-blue-800 transition-colors border border-blue-200">
              <Zap className="w-8 h-8 text-blue-600" />
              <div>
                <h3 className="font-bold text-lg text-blue-900">AI Insights</h3>
                <p className="text-xs text-blue-600">Smart metrics</p>
              </div>
            </Link>
            <Link to="/vendor/forecast" className="flex items-center gap-4 p-5 bg-green-50 rounded-xl hover:bg-green-100 hover:text-green-800 transition-colors border border-green-200">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="font-bold text-lg text-green-900">Demand Forecast</h3>
                <p className="text-xs text-green-600">Sales prediction</p>
              </div>
            </Link>
            <Link to="/vendor/alerts" className="flex items-center gap-4 p-5 bg-amber-50 rounded-xl hover:bg-amber-100 hover:text-amber-800 transition-colors border border-amber-200">
              <Bell className="w-8 h-8 text-amber-600" />
              <div>
                <h3 className="font-bold text-lg text-amber-900">Alerts & Anomalies</h3>
                <p className="text-xs text-amber-600">Smart notifications</p>
              </div>
            </Link>
            <Link to="/vendor/workflows" className="flex items-center gap-4 p-5 bg-purple-50 rounded-xl hover:bg-purple-100 hover:text-purple-800 transition-colors border border-purple-200">
              <Cpu className="w-8 h-8 text-purple-600" />
              <div>
                <h3 className="font-bold text-lg text-purple-900">Automation</h3>
                <p className="text-xs text-purple-600">Smart workflows</p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
