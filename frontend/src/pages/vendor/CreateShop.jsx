import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Store, MapPin, Phone, FileText } from 'lucide-react';

const CreateShop = () => {
  const [formData, setFormData] = useState({ shopName: '', address: '', contactNumber: '', description: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/shop/create', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      navigate('/vendor');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to create shop');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mt-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Create Your Shop</h2>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Name</label>
          <div className="relative">
            <Store className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
            <input type="text" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={(e) => setFormData({...formData, shopName: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
          <div className="relative">
            <MapPin className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
            <input type="text" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={(e) => setFormData({...formData, address: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contact Number</label>
          <div className="relative">
            <Phone className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
            <input type="text" required className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={(e) => setFormData({...formData, contactNumber: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
          <div className="relative">
            <FileText className="w-5 h-5 absolute left-3.5 top-3 text-gray-400" />
            <textarea rows="4" className="pl-11 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
          </div>
        </div>
        <button type="submit" className="w-full bg-indigo-600 text-white p-3.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors">
          Create Shop
        </button>
      </form>
    </div>
  );
};

export default CreateShop;
