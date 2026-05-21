import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { NotificationContext } from '../context/NotificationContext';
import { LogOut, Store, ShoppingCart, Bell } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartItemCount } = useContext(CartContext);
  const { unreadCount } = useContext(NotificationContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notificationPath = user?.role === 'vendor' ? '/vendor/orders' : '/my-orders';

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to={user?.role === 'vendor' ? '/vendor' : '/'} className="text-2xl font-extrabold text-indigo-600 flex items-center gap-2 tracking-tight">
          <Store className="w-7 h-7" /> LocalMart
        </Link>
        <div>
          {user ? (
            <div className="flex items-center gap-6">
              <span className="text-gray-600 font-medium hidden sm:inline-block">Hi, {user.name}</span>
              {user.role === 'customer' && (
                <>
                  <Link to="/home" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Home (AI)</Link>
                  <Link to="/ai-assistant" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Assistant</Link>
                  <Link to="/nearby" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Nearby</Link>
                  <Link to="/search" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Search</Link>
                  <Link to="/tracking" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Tracking</Link>
                  <Link to="/wallet" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Wallet</Link>
                  <Link to="/offers" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Coupons</Link>
                  <Link to="/my-orders" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">My Orders</Link>
                  <Link to="/support" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Support</Link>
                </>
              )}
              {user.role === 'vendor' && (
                <>
                  <Link to="/vendor/products" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Products</Link>
                  <Link to="/vendor/add-product" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Add Product</Link>
                  <Link to="/vendor/orders" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors">Orders</Link>
                </>
              )}

              <div className="flex items-center gap-4 border-l border-gray-200 pl-6">
                <Link to={notificationPath} className="relative text-gray-500 hover:text-indigo-600 transition-colors">
                  <Bell className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                {user.role === 'customer' && (
                  <Link to="/cart" className="relative text-indigo-600 hover:text-indigo-800 transition-colors">
                    <ShoppingCart className="w-6 h-6" />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>
                )}

                <button 
                  onClick={handleLogout} 
                  className="flex items-center gap-1 text-gray-500 hover:text-red-600 font-medium transition-colors"
                >
                  <LogOut className="w-5 h-5" /> Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="space-x-4">
              <Link to="/login" className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors">Log In</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-full font-medium shadow hover:bg-indigo-700 hover:shadow-md transition-all">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
