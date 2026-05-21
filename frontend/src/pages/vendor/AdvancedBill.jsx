import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

const AdvancedBill = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ customerName: '', customerPhone: '', paymentMethod: 'UPI', discount: 0, tax: 0 });
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [error, setError] = useState('');
  
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch products to allow selecting them for the bill
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/product/my', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setProducts(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProducts();
  }, [user.token]);

  const handleAddItem = () => {
    if (!selectedProduct) return setError('Select a product');
    if (selectedQuantity <= 0) return setError('Quantity must be greater than 0');
    
    const product = products.find(p => p._id === selectedProduct);
    if (!product) return;

    // Check if already in items
    const existing = items.find(i => i.productId === selectedProduct);
    if (existing) {
      setItems(items.map(i => i.productId === selectedProduct ? { ...i, quantity: i.quantity + Number(selectedQuantity) } : i));
    } else {
      setItems([...items, { productId: product._id, name: product.name, price: product.price, quantity: Number(selectedQuantity) }]);
    }
    
    setSelectedProduct('');
    setSelectedQuantity(1);
    setError('');
  };

  const handleRemoveItem = (productId) => {
    setItems(items.filter(i => i.productId !== productId));
  };

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = Number(formData.discount) || 0;
  const taxAmount = (subtotal - discountAmount) * ((Number(formData.tax) || 0) / 100);
  const totalAmount = subtotal - discountAmount + taxAmount;

  const handleGenerateBill = async () => {
    if (items.length === 0) return setError('Add at least one item');
    if (!formData.customerName || !formData.customerPhone) return setError('Customer details are required');

    try {
      const res = await axios.post('http://localhost:5000/api/bill/generate-advanced', {
        ...formData,
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity }))
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      
      // Navigate to Sales Reports
      navigate('/vendor/reports');
      // Optionally open the PDF in new tab
      window.open(`http://localhost:5000/api/bill/${res.data._id}/download`, '_blank');
    } catch (err) {
      setError(err.response?.data?.msg || 'Error generating bill');
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex items-center gap-4 mb-6 px-1">
        <Link to="/vendor/reports" className="p-2 bg-white rounded-full shadow-sm border border-gray-100 hover:bg-gray-50 text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">Generate Advanced Bill</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-1">
        
        {/* Left Side: Form */}
        <div className="md:col-span-2 space-y-4">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
          
          {/* Customer Details */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-bold text-gray-900 border-b pb-2">Customer Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Name</label>
                <input type="text" className="w-full p-2 border border-gray-200 rounded-lg text-sm" placeholder="John Doe" onChange={e => setFormData({...formData, customerName: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                <input type="text" className="w-full p-2 border border-gray-200 rounded-lg text-sm" placeholder="9876543210" onChange={e => setFormData({...formData, customerPhone: e.target.value})} />
              </div>
            </div>
          </div>

          {/* Add Item */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-bold text-gray-900 border-b pb-2">Add Items</h3>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Product</label>
                <select className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                  <option value="">Select a product...</option>
                  {products.map(p => <option key={p._id} value={p._id}>{p.name} - ₹{p.price}</option>)}
                </select>
              </div>
              <div className="w-24">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Qty</label>
                <input type="number" min="1" className="w-full p-2 border border-gray-200 rounded-lg text-sm" value={selectedQuantity} onChange={e => setSelectedQuantity(e.target.value)} />
              </div>
              <button onClick={handleAddItem} className="bg-indigo-50 text-indigo-600 p-2 rounded-lg hover:bg-indigo-100 border border-indigo-100 transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Item List */}
            {items.length > 0 && (
              <div className="mt-4 border-t pt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b border-gray-100">
                      <th className="pb-2 font-medium">Item</th>
                      <th className="pb-2 font-medium text-center">Qty</th>
                      <th className="pb-2 font-medium text-right">Price</th>
                      <th className="pb-2 font-medium text-right">Total</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.productId} className="border-b border-gray-50">
                        <td className="py-2">{item.name}</td>
                        <td className="py-2 text-center">{item.quantity}</td>
                        <td className="py-2 text-right">₹{item.price}</td>
                        <td className="py-2 text-right">₹{item.price * item.quantity}</td>
                        <td className="py-2 text-right">
                          <button onClick={() => handleRemoveItem(item.productId)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4"/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Bill Summary */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 border-b pb-2 mb-4">Summary</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Discount (₹)</span>
                <input type="number" min="0" className="w-20 p-1 text-right border border-gray-200 rounded text-sm" value={formData.discount} onChange={e => setFormData({...formData, discount: e.target.value})} />
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Tax (%)</span>
                <input type="number" min="0" className="w-20 p-1 text-right border border-gray-200 rounded text-sm" value={formData.tax} onChange={e => setFormData({...formData, tax: e.target.value})} />
              </div>

              <div className="flex justify-between border-t pt-3 mt-3">
                <span className="font-bold text-gray-900 text-base">Total Amount</span>
                <span className="font-extrabold text-indigo-600 text-lg">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Payment Method</label>
              <select className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white" value={formData.paymentMethod} onChange={e => setFormData({...formData, paymentMethod: e.target.value})}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </select>
            </div>

            <button onClick={handleGenerateBill} className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
              Generate Bill (PDF)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdvancedBill;
