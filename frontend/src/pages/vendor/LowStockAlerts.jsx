import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { AlertTriangle, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const LowStockAlerts = () => {
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchLowStock = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/inventory/low-stock', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setLowStock(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLowStock();
  }, [user.token]);

  if (loading) return <div className="text-center py-10">Loading alerts...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <AlertTriangle className="w-6 h-6 text-red-500" />
        <h1 className="text-2xl font-bold text-gray-900">Low Stock Alerts</h1>
      </div>

      {lowStock.length === 0 ? (
        <div className="bg-green-50 text-green-700 p-6 rounded-2xl border border-green-100 text-center mx-1">
          <p className="font-medium">All products are well stocked!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 px-1">
          {lowStock.map(item => (
            <div key={item._id} className="bg-red-50 rounded-2xl p-4 border border-red-100 flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-red-50">
                {item.product?.image ? (
                  <img src={`http://localhost:5000${item.product.image}`} alt={item.product.name} className="w-full h-full object-cover" />
                ) : <Package className="w-8 h-8 m-4 text-gray-300" />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-gray-900 truncate">{item.product?.name || 'Unknown Product'}</h3>
                <div className="flex justify-between items-end mt-2">
                  <div>
                    <p className="text-sm text-red-600 font-bold">Current: {item.quantity}</p>
                    <p className="text-xs text-gray-500">Min. Threshold: {item.lowStockThreshold}</p>
                  </div>
                  <Link to="/vendor/inventory" className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 font-medium transition-colors">
                    Stock In
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LowStockAlerts;
