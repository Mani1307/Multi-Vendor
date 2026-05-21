import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ArrowLeft, Upload } from 'lucide-react';

const AddProduct = () => {
  const [formData, setFormData] = useState({ name: '', category: '', price: '', quantity: '' });
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', formData.name);
    data.append('category', formData.category);
    data.append('price', formData.price);
    data.append('quantity', formData.quantity);
    if (image) data.append('image', image);

    try {
      await axios.post('http://localhost:5000/api/product/add', data, {
        headers: { 
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      navigate('/vendor/products');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to add product');
    }
  };

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-4 mb-6 px-1">
        <Link to="/vendor" className="p-2 bg-white rounded-full shadow-sm border border-gray-100 hover:bg-gray-50 text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">Add Product</h2>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mx-1">
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">Product Name</label>
            <input 
              type="text" 
              required 
              placeholder="Enter product name"
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm" 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">Category</label>
            <select 
              required 
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm appearance-none bg-white" 
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              defaultValue=""
            >
              <option value="" disabled>Select category</option>
              <option value="Groceries">Groceries</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Snacks">Snacks</option>
              <option value="Beverages">Beverages</option>
              <option value="Pharmacy">Pharmacy</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">Price</label>
            <input 
              type="number" 
              required 
              placeholder="Enter price"
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm" 
              onChange={(e) => setFormData({...formData, price: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">Quantity</label>
            <input 
              type="number" 
              required 
              placeholder="Enter quantity"
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm" 
              onChange={(e) => setFormData({...formData, quantity: e.target.value})} 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1.5">Image</label>
            <div className="relative border border-gray-200 rounded-xl p-3 flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                required 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                onChange={(e) => setImage(e.target.files[0])} 
              />
              <div className="flex items-center gap-2 text-gray-500">
                <Upload className="w-5 h-5" />
                <span className="text-sm font-medium">{image ? image.name : 'Choose Image'}</span>
              </div>
            </div>
          </div>

          <button type="submit" className="w-full bg-blue-500 text-white p-3.5 rounded-xl font-bold hover:bg-blue-600 transition-colors mt-6 shadow-sm">
            Add Product
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
