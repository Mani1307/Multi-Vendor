import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Settings, MapPin, Store } from 'lucide-react';

const ShopSettings = () => {
  const [shop, setShop] = useState(null);
  const [formData, setFormData] = useState({ lat: '', lng: '', deliveryRadius: 5, isOpen: true, ownerName: '', pinCode: '', gstNo: '' });
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchShop();
  }, [user.token]);

  const fetchShop = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/shop/my', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setShop(res.data);
      setFormData({
        lat: res.data.location?.coordinates[1] || '',
        lng: res.data.location?.coordinates[0] || '',
        deliveryRadius: res.data.deliveryRadius || 5,
        isOpen: res.data.isOpen !== undefined ? res.data.isOpen : true,
        ownerName: res.data.ownerName || '',
        pinCode: res.data.pinCode || '',
        gstNo: res.data.gstNo || ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setFormData({ ...formData, lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => alert('Could not get location')
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.patch('http://localhost:5000/api/shop/update-location', formData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Settings updated successfully!');
    } catch (err) {
      alert('Error updating settings');
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6 px-1">
        <Settings className="w-6 h-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-gray-900">Shop Settings</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mx-1 space-y-5">
        
        {/* Toggle Open/Closed */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div className="flex items-center gap-3">
            <Store className={`w-5 h-5 ${formData.isOpen ? 'text-green-500' : 'text-gray-400'}`} />
            <div>
              <p className="font-bold text-gray-900">Shop Status</p>
              <p className="text-xs text-gray-500">{formData.isOpen ? 'Accepting orders' : 'Currently closed'}</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={formData.isOpen} onChange={e => setFormData({...formData, isOpen: e.target.checked})} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
          </label>
        </div>

        {/* Business Settings */}
        <div>
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Store className="w-4 h-4 text-indigo-500"/> Business Details</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Owner Name</label>
              <input type="text" className="w-full p-3 border border-gray-200 rounded-xl text-sm" value={formData.ownerName} onChange={e => setFormData({...formData, ownerName: e.target.value})} placeholder="Owner Name" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">PIN Code</label>
              <input type="text" className="w-full p-3 border border-gray-200 rounded-xl text-sm" value={formData.pinCode} onChange={e => setFormData({...formData, pinCode: e.target.value})} placeholder="e.g. 400001" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">GST Number</label>
              <input type="text" className="w-full p-3 border border-gray-200 rounded-xl text-sm" value={formData.gstNo} onChange={e => setFormData({...formData, gstNo: e.target.value})} placeholder="GST Number" />
            </div>
          </div>
        </div>

        {/* Location Settings */}
        <div>
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-indigo-500"/> Location & Delivery</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Latitude</label>
              <input type="number" step="any" required className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-gray-50" value={formData.lat} onChange={e => setFormData({...formData, lat: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Longitude</label>
              <input type="number" step="any" required className="w-full p-3 border border-gray-200 rounded-xl text-sm bg-gray-50" value={formData.lng} onChange={e => setFormData({...formData, lng: e.target.value})} />
            </div>
            <button type="button" onClick={handleGetCurrentLocation} className="text-sm font-bold text-indigo-600 hover:text-indigo-700 mt-1">
              + Use my current location
            </button>
            
            <div className="pt-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Delivery Radius (km)</label>
              <input type="number" min="1" required className="w-full p-3 border border-gray-200 rounded-xl text-sm" value={formData.deliveryRadius} onChange={e => setFormData({...formData, deliveryRadius: e.target.value})} />
            </div>
          </div>
        </div>

        <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors">
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default ShopSettings;
