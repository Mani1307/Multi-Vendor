import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Package, AlertTriangle, Plus, Minus } from 'lucide-react';

const InventoryManagement = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchInventory();
  }, [user.token]);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/inventory/shop', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setInventory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStockTransaction = async (productId, type) => {
    const quantity = prompt(`Enter quantity to stock ${type.toLowerCase()}:`);
    if (!quantity || isNaN(quantity) || quantity <= 0) return;

    try {
      await axios.post(`http://localhost:5000/api/inventory/stock-${type.toLowerCase()}`, {
        productId,
        quantity,
        reason: 'Manual adjustment'
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchInventory();
    } catch (err) {
      alert(err.response?.data?.msg || 'Error updating stock');
    }
  };

  const updateThreshold = async (inventoryId) => {
    const threshold = prompt("Enter new low stock threshold:");
    if (!threshold || isNaN(threshold) || threshold < 0) return;

    try {
      await axios.patch('http://localhost:5000/api/inventory/update', {
        inventoryId,
        lowStockThreshold: threshold
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchInventory();
    } catch (err) {
      alert('Error updating threshold');
    }
  };

  if (loading) return <div className="text-center py-10">Loading inventory...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 px-1">Inventory Management</h1>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-sm text-gray-600">
              <th className="p-4 font-semibold">Product</th>
              <th className="p-4 font-semibold">Current Stock</th>
              <th className="p-4 font-semibold">Threshold</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.length === 0 ? (
              <tr><td colSpan="4" className="p-4 text-center text-gray-500">No inventory data found. Add products first.</td></tr>
            ) : (
              inventory.map(item => (
                <tr key={item._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product?.image ? (
                          <img src={`http://localhost:5000${item.product.image}`} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : <Package className="w-5 h-5 m-2.5 text-gray-400" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{item.product?.name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{item.product?.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`font-bold ${item.quantity <= item.lowStockThreshold ? 'text-red-600' : 'text-green-600'}`}>
                      {item.quantity}
                    </span>
                  </td>
                  <td className="p-4">
                    <button onClick={() => updateThreshold(item._id)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium underline">
                      {item.lowStockThreshold}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleStockTransaction(item.product._id, 'IN')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="Stock In">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleStockTransaction(item.product._id, 'OUT')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="Stock Out">
                        <Minus className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryManagement;
