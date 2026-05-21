import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AllShops from './pages/customer/AllShops';
import ShopDetails from './pages/customer/ShopDetails';
import Cart from './pages/customer/Cart';
import CreateShop from './pages/vendor/CreateShop';
import Dashboard from './pages/vendor/Dashboard';
import AddProduct from './pages/vendor/AddProduct';
import MyProducts from './pages/vendor/MyProducts';
import InventoryManagement from './pages/vendor/InventoryManagement';
import LowStockAlerts from './pages/vendor/LowStockAlerts';
import AnalyticsDashboard from './pages/vendor/AnalyticsDashboard';
import SalesReports from './pages/vendor/SalesReports';
import AdvancedBill from './pages/vendor/AdvancedBill';

import NearbyShops from './pages/customer/NearbyShops';
import VoiceSearch from './pages/customer/VoiceSearch';
import Wallet from './pages/customer/Wallet';
import Offers from './pages/customer/Offers';
import SupportTickets from './pages/customer/SupportTickets';
import PersonalizedHome from './pages/customer/PersonalizedHome';
import AIAssistant from './pages/customer/AIAssistant';
import PredictiveTracking from './pages/customer/PredictiveTracking';
import MyOrders from './pages/customer/MyOrders';

import ShopSettings from './pages/vendor/ShopSettings';
import CouponManagement from './pages/vendor/CouponManagement';
import ReviewManagement from './pages/vendor/ReviewManagement';
import Subscription from './pages/vendor/Subscription';
import EarningsPayouts from './pages/vendor/EarningsPayouts';
import VendorSupport from './pages/vendor/VendorSupport';
import AIInsightsDashboard from './pages/vendor/AIInsightsDashboard';
import DemandForecast from './pages/vendor/DemandForecast';
import AlertsAnomalies from './pages/vendor/AlertsAnomalies';
import AutomationWorkflows from './pages/vendor/AutomationWorkflows';
import VendorOrders from './pages/vendor/VendorOrders';
import KhataBook from './pages/vendor/KhataBook';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageVendors from './pages/admin/ManageVendors';
import AdminTickets from './pages/admin/AdminTickets';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    if (user.role === 'admin') return <Navigate to="/admin" />;
    return <Navigate to={user.role === 'vendor' ? '/vendor' : '/'} />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-8">
              <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Routes */}
              <Route path="/" element={<ProtectedRoute role="customer"><AllShops /></ProtectedRoute>} />
              <Route path="/shop/:id" element={<ProtectedRoute role="customer"><ShopDetails /></ProtectedRoute>} />
              <Route path="/nearby" element={<ProtectedRoute role="customer"><NearbyShops /></ProtectedRoute>} />
              <Route path="/search" element={<ProtectedRoute role="customer"><VoiceSearch /></ProtectedRoute>} />
              <Route path="/wallet" element={<ProtectedRoute role="customer"><Wallet /></ProtectedRoute>} />
              <Route path="/offers" element={<ProtectedRoute role="customer"><Offers /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute role="customer"><SupportTickets /></ProtectedRoute>} />
              <Route path="/home" element={<ProtectedRoute role="customer"><PersonalizedHome /></ProtectedRoute>} />
              <Route path="/ai-assistant" element={<ProtectedRoute role="customer"><AIAssistant /></ProtectedRoute>} />
              <Route path="/tracking" element={<ProtectedRoute role="customer"><PredictiveTracking /></ProtectedRoute>} />
              <Route path="/cart" element={<ProtectedRoute role="customer"><Cart /></ProtectedRoute>} />
              <Route path="/my-orders" element={<ProtectedRoute role="customer"><MyOrders /></ProtectedRoute>} />

              {/* Vendor Routes */}
              <Route path="/vendor" element={<ProtectedRoute role="vendor"><Dashboard /></ProtectedRoute>} />
              <Route path="/vendor/create-shop" element={<ProtectedRoute role="vendor"><CreateShop /></ProtectedRoute>} />
              <Route path="/vendor/add-product" element={<ProtectedRoute role="vendor"><AddProduct /></ProtectedRoute>} />
              <Route path="/vendor/products" element={<ProtectedRoute role="vendor"><MyProducts /></ProtectedRoute>} />
              <Route path="/vendor/inventory" element={<ProtectedRoute role="vendor"><InventoryManagement /></ProtectedRoute>} />
              <Route path="/vendor/low-stock" element={<ProtectedRoute role="vendor"><LowStockAlerts /></ProtectedRoute>} />
              <Route path="/vendor/analytics" element={<ProtectedRoute role="vendor"><AnalyticsDashboard /></ProtectedRoute>} />
              <Route path="/vendor/reports" element={<ProtectedRoute role="vendor"><SalesReports /></ProtectedRoute>} />
              <Route path="/vendor/generate-bill" element={<ProtectedRoute role="vendor"><AdvancedBill /></ProtectedRoute>} />
              <Route path="/vendor/settings" element={<ProtectedRoute role="vendor"><ShopSettings /></ProtectedRoute>} />
              <Route path="/vendor/coupons" element={<ProtectedRoute role="vendor"><CouponManagement /></ProtectedRoute>} />
              <Route path="/vendor/reviews" element={<ProtectedRoute role="vendor"><ReviewManagement /></ProtectedRoute>} />
              <Route path="/vendor/subscription" element={<ProtectedRoute role="vendor"><Subscription /></ProtectedRoute>} />
              <Route path="/vendor/payouts" element={<ProtectedRoute role="vendor"><EarningsPayouts /></ProtectedRoute>} />
              <Route path="/vendor/support" element={<ProtectedRoute role="vendor"><VendorSupport /></ProtectedRoute>} />
              <Route path="/vendor/ai-insights" element={<ProtectedRoute role="vendor"><AIInsightsDashboard /></ProtectedRoute>} />
              <Route path="/vendor/forecast" element={<ProtectedRoute role="vendor"><DemandForecast /></ProtectedRoute>} />
              <Route path="/vendor/alerts" element={<ProtectedRoute role="vendor"><AlertsAnomalies /></ProtectedRoute>} />
              <Route path="/vendor/workflows" element={<ProtectedRoute role="vendor"><AutomationWorkflows /></ProtectedRoute>} />
              <Route path="/vendor/orders" element={<ProtectedRoute role="vendor"><VendorOrders /></ProtectedRoute>} />
              <Route path="/vendor/khata" element={<ProtectedRoute role="vendor"><KhataBook /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/vendors" element={<ProtectedRoute role="admin"><ManageVendors /></ProtectedRoute>} />
              <Route path="/admin/tickets" element={<ProtectedRoute role="admin"><AdminTickets /></ProtectedRoute>} />
            </Routes>
          </main>
        </div>
      </Router>
    </NotificationProvider>
  </CartProvider>
</AuthProvider>
  );
}

export default App;
